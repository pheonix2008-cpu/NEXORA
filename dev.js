import { spawn } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))
const envPath = resolve(root, '.env')
const logDirectory = resolve(root, 'logs')
const logPath = resolve(logDirectory, 'dev.log')
const children = []
let shuttingDown = false

mkdirSync(logDirectory, { recursive: true })

function timestamp() {
  return new Date().toISOString()
}

function log(message) {
  const line = `[${timestamp()}] ${message}`
  process.stdout.write(`${line}\n`)
  appendFileSync(logPath, `${line}\n`)
}

function updateEnvValue(contents, key, value) {
  const lines = contents.split(/\r?\n/)
  const index = lines.findIndex(line => new RegExp(`^\\s*${key}\\s*=`).test(line))
  if (index >= 0) lines[index] = `${key}=${value}`
  else lines.push(`${key}=${value}`)
  return lines.join('\n')
}

function configureAccessCodes() {
  if (!existsSync(envPath)) {
    writeFileSync(envPath, readFileSync(resolve(root, '.env.example'), 'utf8'), { mode: 0o600 })
  }
  process.loadEnvFile(envPath)
  let contents = readFileSync(envPath, 'utf8')
  for (const [key, fallback] of [
    ['STUDENT_ACCESS_CODE', '4682'],
    ['ADMIN_PASSWORD', '8508'],
    ['MENTOR_PASSWORD', '2468'],
  ]) {
    const current = String(process.env[key] || '').trim()
    const value = /^\d{4}$/.test(current) ? current : fallback
    process.env[key] = value
    contents = updateEnvValue(contents, key, value)
  }
  writeFileSync(envPath, contents, { mode: 0o600 })
}

function startService(name, args) {
  log(`$ node ${args.join(' ')}`)
  const child = spawn(process.execPath, args, {
    cwd: root,
    stdio: ['inherit', 'pipe', 'pipe'],
  })
  children.push(child)

  for (const [streamName, stream] of [['stdout', child.stdout], ['stderr', child.stderr]]) {
    stream.on('data', chunk => {
      const output = chunk.toString()
      process[streamName].write(output)
      appendFileSync(logPath, output.split(/\r?\n/).filter(Boolean).map(line => `[${timestamp()}] [${name}] ${line}`).join('\n') + '\n')
    })
  }

  child.on('error', error => {
    log(`[${name}] Could not start: ${error.message}`)
    stop(1)
  })
  child.on('exit', (code, signal) => {
    if (!shuttingDown) {
      log(`[${name}] Stopped unexpectedly (${signal || `exit ${code}`}).`)
      stop(code || 1)
    }
  })
  return child
}

function stop(exitCode = 0) {
  if (shuttingDown) return
  shuttingDown = true
  process.exitCode = exitCode
  children.forEach(child => {
    if (child.exitCode === null) child.kill()
  })
}

function apiHealthEndpoint(port = Number(process.env.PORT || 3001)) {
  const configuredHost = process.env.HOST || '127.0.0.1'
  const host = configuredHost === '0.0.0.0' || configuredHost === '::'
    ? '127.0.0.1'
    : configuredHost.includes(':') ? `[${configuredHost}]` : configuredHost
  return `http://${host}:${port}/api/health`
}

function configuredAiProvider() {
  const apiKey = String(process.env.AI_API_KEY || process.env.OPENAI_API_KEY || '').trim()
  return apiKey
    ? { aiProvider: 'api-key', aiModel: String(process.env.AI_MODEL || 'gpt-4o-mini').trim() }
    : { aiProvider: 'ollama', aiModel: String(process.env.OLLAMA_FAST_MODEL || 'qwen2.5:1.5b').trim() }
}

async function apiHealth(endpoint) {
  try {
    const response = await fetch(endpoint, { signal: AbortSignal.timeout(1000) })
    if (!response.ok) return null
    const health = await response.json()
    return health?.ok === true ? health : null
  } catch {
    return null
  }
}

async function apiIsHealthy(endpoint, expectedProvider) {
  const health = await apiHealth(endpoint)
  return health?.aiProvider === expectedProvider.aiProvider
    && health?.aiModel === expectedProvider.aiModel
}

function apiPortIsAvailable(port) {
  return new Promise(resolveAvailability => {
    const server = createServer()
    server.once('error', () => resolveAvailability(false))
    server.listen(port, '127.0.0.1', () => server.close(() => resolveAvailability(true)))
  })
}

async function findApiPort(startPort, expectedProvider) {
  for (let port = startPort; port < startPort + 100; port += 1) {
    if (await apiIsHealthy(apiHealthEndpoint(port), expectedProvider)) return { port, reuse: true }
    if (await apiPortIsAvailable(port)) return { port, reuse: false }
  }
  throw new Error(`Could not find an available API port starting at ${startPort}.`)
}

function localOllamaEndpoint(endpoint) {
  try {
    const hostname = new URL(endpoint).hostname
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1' || hostname === '[::1]'
  } catch {
    throw new Error('OLLAMA_API_URL must be a valid URL.')
  }
}

async function ollamaModels(endpoint) {
  try {
    const response = await fetch(`${endpoint}/api/tags`, { signal: AbortSignal.timeout(1500) })
    if (!response.ok) return null
    const payload = await response.json()
    return Array.isArray(payload?.models) ? payload.models : null
  } catch {
    return null
  }
}

function startOllama() {
  const executable = process.platform === 'win32' ? 'ollama.exe' : 'ollama'
  log('$ ollama serve')
  const child = spawn(executable, ['serve'], {
    cwd: root,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  children.push(child)
  let startError = null

  for (const [streamName, stream] of [['stdout', child.stdout], ['stderr', child.stderr]]) {
    stream.on('data', chunk => {
      const output = chunk.toString()
      process[streamName].write(output)
      appendFileSync(logPath, output.split(/\r?\n/).filter(Boolean).map(line => `[${timestamp()}] [ollama] ${line}`).join('\n') + '\n')
    })
  }

  child.on('error', error => { startError = error })
  child.on('exit', (code, signal) => {
    if (!shuttingDown) {
      log(`[ollama] Stopped unexpectedly (${signal || `exit ${code}`}).`)
      stop(code || 1)
    }
  })

  return {
    child,
    getStartError: () => startError,
  }
}

async function waitForOllama(endpoint, ollamaProcess = null) {
  const deadline = Date.now() + 30000

  while (Date.now() < deadline) {
    const startError = ollamaProcess?.getStartError()
    if (startError) {
      throw new Error(`Could not start Ollama automatically: ${startError.message}. Install Ollama or start it manually.`)
    }
    if (ollamaProcess && ollamaProcess.child.exitCode !== null) {
      throw new Error('Ollama exited before its local API became ready.')
    }
    const models = await ollamaModels(endpoint)
    if (models) return models
    await new Promise(resolveDelay => setTimeout(resolveDelay, 500))
  }
  throw new Error('Ollama did not become ready within 30 seconds. Check the Ollama installation and OLLAMA_API_URL.')
}

function pullOllamaModel(model, endpoint) {
  const executable = process.platform === 'win32' ? 'ollama.exe' : 'ollama'
  log(`Ollama model "${model}" is missing; downloading it now. The first download may take several minutes.`)
  return new Promise((resolvePull, rejectPull) => {
    const child = spawn(executable, ['pull', model], {
      cwd: root,
      env: { ...process.env, OLLAMA_HOST: endpoint },
      stdio: 'inherit',
    })
    children.push(child)
    child.on('error', error => rejectPull(new Error(`Could not download Ollama model "${model}": ${error.message}`)))
    child.on('exit', code => {
      if (code === 0) resolvePull()
      else rejectPull(new Error(`Ollama model download failed with exit code ${code}.`))
    })
  })
}

async function verifyOllamaModel(endpoint, model) {
  const response = await fetch(`${endpoint}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      stream: false,
      messages: [{ role: 'user', content: 'Reply with the single word READY.' }],
      options: { num_predict: 2 },
    }),
    signal: AbortSignal.timeout(180000),
  })
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 300)
    throw new Error(`Ollama model "${model}" failed its startup check (${response.status}): ${detail}`)
  }
  const payload = await response.json()
  if (!String(payload?.message?.content || payload?.response || '').trim()) {
    throw new Error(`Ollama model "${model}" returned no response during its startup check.`)
  }
}

async function ensureAiProvider() {
  if (String(process.env.AI_API_KEY || process.env.OPENAI_API_KEY || '').trim()) {
    log('Configured server-side AI provider found.')
    return
  }

  const endpoint = String(process.env.OLLAMA_API_URL || 'http://127.0.0.1:11434').trim().replace(/\/$/, '')
  const model = String(process.env.OLLAMA_FAST_MODEL || 'qwen2.5:1.5b').trim()
  const isLocal = localOllamaEndpoint(endpoint)
  let models = await ollamaModels(endpoint)
  let ollamaProcess = null

  if (!models) {
    if (!isLocal) {
      throw new Error('The configured Ollama endpoint is unavailable. Start it, correct OLLAMA_API_URL, or configure AI_API_KEY.')
    }
    log('Local Ollama is not running; starting it before the API.')
    ollamaProcess = startOllama()
    models = await waitForOllama(endpoint, ollamaProcess)
  }

  if (!models.some(item => item.name === model || item.model === model)) {
    if (!isLocal) {
      throw new Error(`Ollama model "${model}" is not installed on the configured endpoint.`)
    }
    await pullOllamaModel(model, endpoint)
    models = await waitForOllama(endpoint, ollamaProcess)
  }

  if (!models.some(item => item.name === model || item.model === model)) {
    throw new Error(`Ollama model "${model}" is still unavailable after setup.`)
  }
  log(`Checking that Ollama model "${model}" can generate a response.`)
  await verifyOllamaModel(endpoint, model)
  log(`Ollama is ready with model "${model}".`)
}

async function waitForApi(apiProcess, endpoint, expectedProvider) {
  const deadline = Date.now() + 20000

  while (Date.now() < deadline) {
    if (apiProcess && apiProcess.exitCode !== null) throw new Error('API process exited before becoming ready.')
    if (await apiIsHealthy(endpoint, expectedProvider)) return
    await new Promise(resolveDelay => setTimeout(resolveDelay, 250))
  }
  throw new Error(`API did not become ready at ${endpoint}: startup timed out`)
}

async function main() {
  log('Command: npm.cmd run dev')
  configureAccessCodes()
  await ensureAiProvider()

  const preferredPort = Number(process.env.PORT || 3001)
  const expectedProvider = configuredAiProvider()
  let apiPort = preferredPort
  let apiProcess = null
  let reuseApi = await apiIsHealthy(apiHealthEndpoint(apiPort), expectedProvider)
  if (!reuseApi && !await apiPortIsAvailable(apiPort)) {
    const alternative = await findApiPort(apiPort + 1, expectedProvider)
    apiPort = alternative.port
    reuseApi = alternative.reuse
    log(`API port ${preferredPort} is occupied by a different server; using port ${apiPort}.`)
  }

  process.env.PORT = String(apiPort)
  process.env.NEXORA_API_PORT = String(apiPort)
  const endpoint = apiHealthEndpoint(apiPort)
  if (reuseApi) {
    log(`API already healthy at ${endpoint}; reusing the running service.`)
  } else {
    apiProcess = startService('api', ['--watch', 'server.js'])
    log('Waiting for API health check before launching the frontend.')
    await waitForApi(apiProcess, endpoint, expectedProvider)
  }
  log(`API ready at http://127.0.0.1:${apiPort}.`)

  startService('vite', [
    resolve(root, 'node_modules', 'vite', 'bin', 'vite.js'),
    '--host',
    '127.0.0.1',
    '--open',
  ])
}

process.on('SIGINT', () => stop())
process.on('SIGTERM', () => stop())

main().catch(error => {
  log(`Startup failed: ${error.message}`)
  stop(1)
})
