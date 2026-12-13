export async function apiRequest(path, options = {}) {
  const { timeoutMs, ...requestOptions } = options
  const headers = new Headers(options.headers || {})
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  const controller = timeoutMs === undefined ? null : new AbortController()
  const timeout = controller
    ? window.setTimeout(() => controller.abort(), timeoutMs)
    : null
  let response
  try {
    response = await fetch(path, {
      ...requestOptions,
      headers,
      credentials: 'same-origin',
      signal: controller?.signal || options.signal,
    })
  } catch (error) {
    if (controller?.signal.aborted) {
      const timeoutError = new Error(`Request exceeded the ${Math.ceil(timeoutMs / 1000)}-second response limit.`)
      timeoutError.status = 504
      throw timeoutError
    }
    throw error
  } finally {
    if (timeout) window.clearTimeout(timeout)
  }

  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    const error = new Error(payload?.error || `Request failed (${response.status}).`)
    error.status = response.status
    throw error
  }
  return payload
}

export async function apiStreamRequest(path, options = {}, onEvent) {
  const { timeoutMs, ...requestOptions } = options
  const headers = new Headers(options.headers || {})
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  const controller = timeoutMs === undefined ? null : new AbortController()
  const timeout = controller ? window.setTimeout(() => controller.abort(), timeoutMs) : null
  let response
  try {
    response = await fetch(path, {
      ...requestOptions,
      headers,
      credentials: 'same-origin',
      signal: controller?.signal || options.signal,
    })
  } catch (error) {
    if (controller?.signal.aborted) {
      const timeoutError = new Error(`Request exceeded the ${Math.ceil(timeoutMs / 1000)}-second response limit.`)
      timeoutError.status = 504
      throw timeoutError
    }
    throw error
  } finally {
    if (timeout) window.clearTimeout(timeout)
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const error = new Error(payload?.error || `Request failed (${response.status}).`)
    error.status = response.status
    throw error
  }
  if ((response.headers.get('content-type') || '').includes('application/json')) {
    return response.json()
  }
  if (!response.body) throw new Error('The AI response stream is unavailable.')

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let result = null
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const chunks = buffer.split('\n\n')
    buffer = chunks.pop() || ''
    for (const chunk of chunks) {
      const eventLine = chunk.split('\n').find(line => line.startsWith('event: '))
      const dataLine = chunk.split('\n').find(line => line.startsWith('data: '))
      if (!eventLine || !dataLine) continue
      const event = eventLine.slice(7)
      const data = JSON.parse(dataLine.slice(6))
      if (event === 'error') {
        const error = new Error(data.error || 'The AI response could not be completed.')
        error.status = 502
        throw error
      }
      if (event === 'done') result = data
      else onEvent(event, data)
    }
  }
  if (!result) throw new Error('The AI response ended before completion.')
  return result
}
