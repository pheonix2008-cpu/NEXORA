const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const finePointer = window.matchMedia('(pointer: fine)')
const revealObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        revealObserver.unobserve(entry.target)
      })
    }, { threshold: .12, rootMargin: '0px 0px -8%' })
  : null
const counterObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        animateCounter(entry.target)
        counterObserver.unobserve(entry.target)
      })
    }, { threshold: .45 })
  : null
const revealElements = new WeakSet()
const counterElements = new WeakSet()
const tiltElements = new WeakSet()
const mutationObserver = new MutationObserver(() => enhanceMotionTargets())

function setStagger(container) {
  const candidates = [...container.children].filter(element => element.matches(
    '.student-metric-grid > *, .admin-stats > *, .mentor-stats > *, '
    + '.student-overview-grid > *, .student-lower-grid > *, '
    + '.mentor-student-list > *, .mentor-session-list > *, '
    + '.admin-lead-list > *, .admin-student-list > *, '
    + '.admin-content-items > article, .nexora-ai-messages > article, '
    + '.nexora-ai-sources > a, .promise-law-grid > article, '
    + '.approach-grid > article, .nexora-bento-grid > article, .program-grid > article, '
    + '.trust-strip > div, .faq-list > .faq-item',
  ))
  candidates.forEach((element, index) => {
    element.style.setProperty('--motion-index', String(index))
  })
}

function enhanceReveal(element) {
  if (revealElements.has(element)) return
  revealElements.add(element)
  element.dataset.motionReveal ||= 'up'
  if (reducedMotion.matches || !revealObserver) {
    element.classList.add('is-visible')
    return
  }
  revealObserver.observe(element)
}

function animateCounter(element) {
  if (counterElements.has(element)) return
  counterElements.add(element)
  const original = element.dataset.motionCounter || element.textContent.trim()
  const match = original.match(/^(-?\d+(?:\.\d+)?)\s*([^\d]*)$/)
  if (!match) return
  const target = Number(match[1])
  const suffix = match[2]
  if (!Number.isFinite(target) || reducedMotion.matches) {
    element.textContent = original
    return
  }
  const duration = 700
  const startedAt = performance.now()
  const formatter = new Intl.NumberFormat(undefined, {
    maximumFractionDigits: Number.isInteger(target) ? 0 : 1,
  })
  const update = now => {
    const progress = Math.min(1, (now - startedAt) / duration)
    const eased = 1 - (1 - progress) ** 4
    element.textContent = `${formatter.format(target * eased)}${suffix}`
    if (progress < 1) requestAnimationFrame(update)
  }
  requestAnimationFrame(update)
}

function enhanceCounter(element) {
  if (counterElements.has(element)) return
  const original = element.textContent.trim()
  element.dataset.motionCounter = original
  if (reducedMotion.matches || !counterObserver) {
    animateCounter(element)
    return
  }
  counterObserver.observe(element)
}

function resetTilt(event) {
  event.currentTarget.style.setProperty('--motion-tilt-x', '0deg')
  event.currentTarget.style.setProperty('--motion-tilt-y', '0deg')
}

function updateTilt(event) {
  const rect = event.currentTarget.getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width - .5
  const y = (event.clientY - rect.top) / rect.height - .5
  event.currentTarget.style.setProperty('--motion-tilt-x', `${(-y * 2.5).toFixed(2)}deg`)
  event.currentTarget.style.setProperty('--motion-tilt-y', `${(x * 2.5).toFixed(2)}deg`)
}

function enhanceTilt(element) {
  if (tiltElements.has(element) || reducedMotion.matches || !finePointer.matches) return
  tiltElements.add(element)
  element.addEventListener('pointermove', updateTilt)
  element.addEventListener('pointerleave', resetTilt)
}

function enhanceMotionTargets(root = document) {
  root.querySelectorAll('[data-reveal], [data-motion-reveal]').forEach(enhanceReveal)
  root.querySelectorAll('[data-motion-counter]').forEach(enhanceCounter)
  root.querySelectorAll('[data-motion-tilt], [data-tilt]').forEach(enhanceTilt)

  root.querySelectorAll(
    '.student-metric-grid, .admin-stats, .mentor-stats, '
    + '.student-overview-grid, .student-lower-grid, '
    + '.mentor-student-list, .mentor-session-list, '
    + '.admin-lead-list, .admin-student-list, '
    + '.admin-content-items, .nexora-ai-messages, '
    + '.nexora-ai-sources, .promise-law-grid, '
    + '.nexora-bento-grid, .approach-grid, .program-grid, '
    + '.trust-strip, .faq-list',
  ).forEach(setStagger)
}

function handleMotionPreference() {
  if (!reducedMotion.matches) return
  document.querySelectorAll('[data-reveal], [data-motion-reveal]').forEach(element => {
    element.classList.add('is-visible')
  })
  document.querySelectorAll('[data-motion-counter]').forEach(element => {
    element.textContent = element.dataset.motionCounter || element.textContent
  })
}

enhanceMotionTargets()
handleMotionPreference()
requestAnimationFrame(() => document.documentElement.classList.add('motion-ready'))

const homeScrollProgress = document.querySelector('.home-scroll-progress')
if (homeScrollProgress && !reducedMotion.matches) {
  let scrollFrame = 0
  const updateScrollProgress = () => {
    scrollFrame = 0
    const scrollable = document.documentElement.scrollHeight - window.innerHeight
    const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0
    homeScrollProgress.style.setProperty('--home-scroll-progress', `${(progress * 100).toFixed(2)}%`)
  }
  window.addEventListener('scroll', () => {
    if (scrollFrame) return
    scrollFrame = requestAnimationFrame(updateScrollProgress)
  }, { passive: true })
  updateScrollProgress()
}
mutationObserver.observe(document.documentElement, { childList: true, subtree: true })

reducedMotion.addEventListener?.('change', handleMotionPreference)

window.addEventListener('beforeunload', () => {
  revealObserver?.disconnect()
  counterObserver?.disconnect()
  mutationObserver.disconnect()
  document.documentElement.classList.remove('motion-ready')
}, { once: true })
