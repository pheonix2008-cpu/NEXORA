import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, BrainCircuit, Check, ChevronDown, GraduationCap, LoaderCircle, Menu, MessageCircle, ShieldCheck, Sparkles, X } from 'lucide-react'
import AdminDashboard from './AdminDashboard'
import MentorDashboard from './MentorDashboard'
import StudentDashboard from './StudentDashboard'
import PromisesPage from './PromisesPage'
import SectionTitle from './SectionTitle'
import NexoraMascot from './NexoraMascot'
import { contactInfo } from './contactInfo'
import { defaultPromises } from './promiseData'
import { programs, faqs } from './site'
import { apiRequest } from './api'

const initialForm = { name: '', email: '', phone: '', classLevel: 'Class 11', exam: 'Not sure yet', city: '', goal: '', consent: false }
const initialVacancies = 20
const promisesStorageKey = 'nexora_promises'
const whatsappNumber = '919834914247'

function readPromises() {
  try {
    const stored = JSON.parse(localStorage.getItem(promisesStorageKey) || 'null')
    if (Array.isArray(stored)) {
      const savedPromises = stored.filter(promise => typeof promise === 'string').map(promise => promise.trim()).filter(Boolean)
      if (savedPromises.length) return savedPromises
    }
  } catch {
    return [...defaultPromises]
  }
  return [...defaultPromises]
}

function App() {
  const [introState, setIntroState] = useState('entering')
  const [form, setForm] = useState(initialForm)
  const [submitted, setSubmitted] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [question, setQuestion] = useState('')
  const [guideAnswer, setGuideAnswer] = useState('')
  const [guideLoading, setGuideLoading] = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)
  const [mentorOpen, setMentorOpen] = useState(false)
  const [studentOpen, setStudentOpen] = useState(false)
  const [enquiryCount, setEnquiryCount] = useState(0)
  const [promises, setPromises] = useState(readPromises)
  const [enquirySubmitting, setEnquirySubmitting] = useState(false)
  const [enquiryError, setEnquiryError] = useState('')
  const [serverStatusError, setServerStatusError] = useState('')
  const [guideQuestion, setGuideQuestion] = useState('')
  const guideTimerRef = useRef(null)
  const enquiryCountRevisionRef = useRef(0)
  const vacanciesRemaining = Math.max(0, initialVacancies - enquiryCount)
  const remainingVacancyPercent = Math.min(100, (vacanciesRemaining / initialVacancies) * 100)

  function skipIntro() {
    setIntroState('done')
  }

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIntroState('done')
      return
    }

    const leaveTimer = window.setTimeout(() => setIntroState('leaving'), 15000)
    const removeTimer = window.setTimeout(() => setIntroState('done'), 15500)
    return () => {
      window.clearTimeout(leaveTimer)
      window.clearTimeout(removeTimer)
    }
  }, [])

  useEffect(() => {
    let active = true
    const requestRevision = enquiryCountRevisionRef.current
    apiRequest('/api/public/stats')
      .then(result => {
        if (active && requestRevision === enquiryCountRevisionRef.current) {
          setEnquiryCount(result.enquiryCount)
          setServerStatusError('')
        }
      })
      .catch(error => {
        if (active) setServerStatusError(error.message)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const revealElements = document.querySelectorAll('[data-reveal]')
    if (!('IntersectionObserver' in window)) {
      revealElements.forEach(element => element.classList.add('is-visible'))
      return
    }

    let animationFrame = 0
    const updateReveals = () => {
      animationFrame = 0
      revealElements.forEach(element => {
        if (element.classList.contains('is-visible')) return
        const rect = element.getBoundingClientRect()
        if (rect.top < window.innerHeight - 40 && rect.bottom > 40) {
          element.classList.add('is-visible')
        }
      })
    }
    const scheduleRevealUpdate = () => {
      if (!animationFrame) animationFrame = window.requestAnimationFrame(updateReveals)
    }

    window.addEventListener('scroll', scheduleRevealUpdate, { passive: true })
    window.addEventListener('resize', scheduleRevealUpdate)
    scheduleRevealUpdate()
    return () => {
      window.removeEventListener('scroll', scheduleRevealUpdate)
      window.removeEventListener('resize', scheduleRevealUpdate)
      if (animationFrame) window.cancelAnimationFrame(animationFrame)
    }
  }, [])

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reducedMotion.matches) return undefined

    const shell = document.querySelector('.app-shell')
    const story = shell.querySelector('[data-parallax-story]')
    const parallaxSections = [...shell.querySelectorAll('[data-parallax-section]')]
    const parallaxLayers = [...shell.querySelectorAll('[data-parallax-layer]')]
    const tiltElements = [...shell.querySelectorAll('[data-tilt]')]
    let animationFrame = 0

    const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value))
    const smoothstep = (start, end, value) => {
      const progress = clamp((value - start) / (end - start))
      return progress * progress * (3 - 2 * progress)
    }

    const updateMotion = () => {
      animationFrame = 0
      const viewportCenter = window.innerHeight / 2
      const scrollRange = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      shell.style.setProperty('--scroll-progress', String(Math.min(1, window.scrollY / scrollRange)))

      if (story) {
        const rect = story.getBoundingClientRect()
        const storyRange = Math.max(1, story.offsetHeight - window.innerHeight)
        const progress = clamp(-rect.top / storyRange)
        const panelProgress = smoothstep(.05, .42, progress)
        const imageProgress = smoothstep(.25, .58, progress)
        const finalProgress = smoothstep(.72, .9, progress)
        const panelWidth = 74 + panelProgress * 26
        const panelHeight = 42 + panelProgress * 36
        const panelRadius = 24 - panelProgress * 16
        const panelY = 8 - panelProgress * 8

        story.style.setProperty('--story-progress', progress.toFixed(3))
        story.style.setProperty('--story-panel-width', `${panelWidth.toFixed(2)}vw`)
        story.style.setProperty('--story-panel-height', `${panelHeight.toFixed(2)}vh`)
        story.style.setProperty('--story-panel-radius', `${panelRadius.toFixed(2)}px`)
        story.style.setProperty('--story-panel-y', `${panelY.toFixed(2)}vh`)
        story.style.setProperty('--story-backdrop-x', `${(-10 + imageProgress * 20).toFixed(2)}%`)
        story.style.setProperty('--story-backdrop-scale', (1.08 + imageProgress * .22).toFixed(3))
        story.style.setProperty('--story-intro-opacity', (1 - smoothstep(.08, .19, progress)).toFixed(3))
        story.style.setProperty('--story-first-opacity', (smoothstep(.12, .24, progress) * (1 - smoothstep(.43, .54, progress))).toFixed(3))
        story.style.setProperty('--story-second-opacity', (smoothstep(.38, .49, progress) * (1 - smoothstep(.68, .79, progress))).toFixed(3))
        story.style.setProperty('--story-final-opacity', finalProgress.toFixed(3))
        story.style.setProperty('--story-final-y', `${((1 - finalProgress) * 34).toFixed(2)}px`)
        story.style.setProperty('--story-intro-y', `${((1 - (1 - smoothstep(.08, .19, progress))) * -24).toFixed(2)}px`)
        story.style.setProperty('--story-first-y', `${((1 - (smoothstep(.12, .24, progress) * (1 - smoothstep(.43, .54, progress)))) * 45).toFixed(2)}px`)
        story.style.setProperty('--story-second-x', `${((1 - (smoothstep(.38, .49, progress) * (1 - smoothstep(.68, .79, progress)))) * 70).toFixed(2)}px`)
        story.style.setProperty('--story-orbit-scale', (.78 + progress * .42).toFixed(3))
      }

      parallaxSections.forEach(element => {
        const rect = element.getBoundingClientRect()
        const progress = Math.max(0, Math.min(1, (viewportCenter - rect.top) / (window.innerHeight + rect.height)))
        element.style.setProperty('--parallax-progress', progress.toFixed(3))
        element.style.setProperty('--section-offset', `${((progress - .5) * -70).toFixed(2)}px`)
      })

      parallaxLayers.forEach(element => {
        const rect = element.getBoundingClientRect()
        const distanceFromCenter = viewportCenter - (rect.top + rect.height / 2)
        const depth = Number(element.dataset.parallaxLayer) || 0
        element.style.setProperty('--parallax-y', `${Math.max(-52, Math.min(52, distanceFromCenter * depth))}px`)
      })
    }

    const scheduleMotionUpdate = () => {
      if (!animationFrame) animationFrame = window.requestAnimationFrame(updateMotion)
    }

    const resetTilt = event => {
      event.currentTarget.style.setProperty('--tilt-x', '0deg')
      event.currentTarget.style.setProperty('--tilt-y', '0deg')
    }

    const updateTilt = event => {
      const rect = event.currentTarget.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      event.currentTarget.style.setProperty('--tilt-x', `${(-y * 7).toFixed(2)}deg`)
      event.currentTarget.style.setProperty('--tilt-y', `${(x * 7).toFixed(2)}deg`)
    }

    const supportsFinePointer = window.matchMedia('(pointer: fine)').matches
    if (supportsFinePointer) {
      tiltElements.forEach(element => {
        element.addEventListener('pointermove', updateTilt)
        element.addEventListener('pointerleave', resetTilt)
      })
    }

    window.addEventListener('scroll', scheduleMotionUpdate, { passive: true })
    window.addEventListener('resize', scheduleMotionUpdate)
    scheduleMotionUpdate()

    return () => {
      window.removeEventListener('scroll', scheduleMotionUpdate)
      window.removeEventListener('resize', scheduleMotionUpdate)
      if (animationFrame) window.cancelAnimationFrame(animationFrame)
      if (supportsFinePointer) {
        tiltElements.forEach(element => {
          element.removeEventListener('pointermove', updateTilt)
          element.removeEventListener('pointerleave', resetTilt)
        })
      }
    }
  }, [])

  useEffect(() => () => {
    if (guideTimerRef.current) window.clearTimeout(guideTimerRef.current)
  }, [])

  const update = (key, value) => setForm(current => ({ ...current, [key]: value }))

  async function persistEnquiry(lead) {
    const whatsappWindow = window.open('about:blank', '_blank')
    if (whatsappWindow) whatsappWindow.opener = null
    setEnquirySubmitting(true)
    setEnquiryError('')
    try {
      const result = await apiRequest('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify(lead),
      })
      enquiryCountRevisionRef.current += 1
      setEnquiryCount(result.enquiryCount)
      setServerStatusError('')
      const whatsappMessage = `Hi Nexora, I'd like to enquire about the Student Program.

Name: ${lead.name}
Email: ${lead.email}
Phone: ${lead.phone}
Class: ${lead.classLevel}
Primary focus: ${lead.exam}
City / district: ${lead.city || 'Not provided'}
What I need help with: ${lead.goal || 'Not provided'}`

      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`
      if (whatsappWindow) whatsappWindow.location.href = whatsappUrl
      else window.location.assign(whatsappUrl)
      return result
    } catch (error) {
      if (whatsappWindow && !whatsappWindow.closed) whatsappWindow.close()
      throw error
    } finally {
      setEnquirySubmitting(false)
    }
  }

  async function submitLead(e) {
    e.preventDefault()
    const nameInput = e.currentTarget.querySelector('#name')
    if (!form.name.trim()) {
      nameInput.setCustomValidity('Please enter your full name.')
      nameInput.reportValidity()
      return
    }
    nameInput.setCustomValidity('')
    if (!e.currentTarget.reportValidity()) return
    const lead = { ...form, name: form.name.trim(), email: form.email.trim(), city: form.city.trim(), goal: form.goal.trim(), createdAt: new Date().toISOString() }
    try {
      await persistEnquiry(lead)
      setSubmitted(true)
      setForm(initialForm)
    } catch (error) {
      setEnquiryError(error.message)
    }
  }

  async function submitMascotEnquiry(lead) {
    await persistEnquiry(lead)
  }

  function askGuide(e) {
    e.preventDefault()
    const q = question.trim().toLowerCase()
    if (!q || guideLoading) return
    setGuideQuestion(question.trim())
    let answer = 'Start by writing down your target exam, current class and the one topic or decision blocking you. Nexora can help you organise a practical next step. Share your details in the enquiry form if you want a human follow-up.'
    if (q.includes('cet') || q.includes('mht')) answer = 'For MHT-CET, begin with your current syllabus coverage and identify high-priority weak chapters. Keep Board concepts strong too. A mentor can help turn this into a realistic weekly plan.'
    else if (q.includes('jee')) answer = 'For JEE, first clarify whether your immediate focus is Main-level practice, concept building or revision. Avoid copying an unrealistic timetable; build around your current level and available hours.'
    else if (q.includes('neet') || q.includes('medical')) answer = 'For NEET, start with the official syllabus and identify the Biology, Chemistry or Physics topics that need the most attention. Use trusted NCERT-based resources, practise questions regularly, and check current exam information with official sources.'
    else if (q.includes('board')) answer = 'Keep Board preparation integrated with your entrance preparation: understand the concept, practise the required written format and revise it at planned intervals.'
    else if (q.includes('college') || q.includes('admission')) answer = 'College selection depends on your score, category, branch preference, location and counselling rules. Do not rely on a single prediction. A human mentor should review your actual details.'
    setGuideAnswer('')
    setGuideLoading(true)
    if (guideTimerRef.current) window.clearTimeout(guideTimerRef.current)
    guideTimerRef.current = window.setTimeout(() => {
      setGuideAnswer(answer)
      setGuideLoading(false)
      guideTimerRef.current = null
    }, 650)
  }

  function savePromises(nextPromises) {
    try {
      localStorage.setItem(promisesStorageKey, JSON.stringify(nextPromises))
    } catch {
      return false
    }
    setPromises(nextPromises)
    return true
  }

  const updateEnquiryCount = useCallback(nextLeads => {
    enquiryCountRevisionRef.current += 1
    setEnquiryCount(nextLeads.length)
  }, [])

  const nav = <><a href="#approach" onClick={() => setMobileOpen(false)}>Our approach</a><a href="#programs" onClick={() => setMobileOpen(false)}>Guidance</a><a href="#faq" onClick={() => setMobileOpen(false)}>FAQs</a></>

  return <div className="app-shell">
    {introState !== 'done' && <div className={`page-intro ${introState === 'leaving' ? 'is-leaving' : ''}`} role="status" aria-label="Nexora is getting ready">
      <button className="page-intro-skip" type="button" onClick={skipIntro}>Skip intro</button>
      <div className="page-intro-grain" aria-hidden="true"/>
      <div className="page-intro-ribbons" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/></div>
      <div className="page-intro-opening page-intro-stage" aria-hidden="true">
        <div><small>Introducing</small><img src="/nexora-logo.png?v=2" alt="Nexora — Learn, Prepare, Achieve"/><span>LEARN · PREPARE · ACHIEVE</span></div>
      </div>
      <div className="page-intro-purpose page-intro-stage" aria-hidden="true">
        <div className="page-intro-copy"><small>OUR PURPOSE</small><h2>Direction for<br/><em>every learner.</em></h2><p>Nexora turns confusion into a clear next step with focused guidance, practical plans, and support built around each student's goals.</p></div>
        <div className="page-intro-ui"><span/><span/><span/><div><i/><i/><i/></div></div>
      </div>
      <div className="page-intro-design page-intro-stage" aria-hidden="true">
        <div className="page-intro-copy"><small>DESIGN THAT GUIDES</small><h2>Calm visuals.<br/><em>Clear choices.</em></h2><p>A focused interface, purposeful hierarchy, and accessible design that keeps attention on progress rather than noise.</p></div>
        <div className="page-intro-ui"><strong>Weekly plan</strong><span>JEE preparation</span><i/><small>68% of this week's goal complete</small></div>
      </div>
      <div className="page-intro-programs page-intro-stage" aria-hidden="true">
        <div className="page-intro-copy"><small>PROGRAMS</small><h2>Prepared for<br/><em>your pathway.</em></h2><p>NEET, MHT-CET, JEE, Boards, and career clarity — organised around the learner's stage and next decision.</p></div>
        <div className="page-intro-ui"><div><b>NEET</b><span>Concepts · Practice · Revision</span></div><div><b>JEE</b><span>Focus · Problem solving · Progress</span></div><div><b>Career</b><span>Explore · Compare · Decide</span></div></div>
      </div>
      <div className="page-intro-platform page-intro-stage" aria-hidden="true">
        <div className="page-intro-copy"><small>ONE PLATFORM</small><h2>Every journey,<br/><em>in one view.</em></h2><p>Student plans, mentor sessions, progress, resources, and enquiries work together in one connected experience.</p></div>
        <div className="page-intro-ui"><aside><i/><i/><i/><i/><i/><i/></aside><main><i/><i/><i/><i/></main></div>
      </div>
      <div className="page-intro-community page-intro-stage" aria-hidden="true">
        <div className="page-intro-copy"><small>COMMUNITY</small><h2>Learn together.<br/><em>Move forward.</em></h2><p>Students, mentors, and meaningful progress come together in a community designed for clarity and momentum.</p></div>
        <div className="page-intro-ui"><article><b>Student progress</b><span>One focused week at a time</span></article><article><b>Mentor guidance</b><span>Context when it matters</span></article><article><b>Shared momentum</b><span>Small steps, real progress</span></article><article><b>Clear next steps</b><span>A plan built around you</span></article></div>
      </div>
      <div className="page-intro-final page-intro-stage" aria-hidden="true">
        <strong>NEXORA</strong>
        <span>LEARN · PREPARE · ACHIEVE</span>
      </div>
      <div className="page-intro-progress" aria-hidden="true"><span/></div>
    </div>}
    <header className="site-header">
      <a className="brand" href="/" aria-label="Nexora home"><img className="brand-logo" src="/nexora-logo.png?v=2" alt="Nexora logo: Learn, Prepare, Achieve" /></a>
      <nav className="desktop-nav">{nav}</nav>
      <a className="header-promises" href="#promises"><ShieldCheck size={15}/> Our promises</a>
      <button className="header-student" type="button" onClick={() => setStudentOpen(true)}>Student portal</button>
      <button className="header-admin" type="button" onClick={() => setMentorOpen(true)}>Mentor portal</button>
      <button className="header-admin" type="button" onClick={() => setAdminOpen(true)}>Admin login</button>
      <a className="header-cta" href="#enquire">Get started <ArrowUpRight size={16}/></a>
      <button className="menu-toggle" aria-label="Toggle menu" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X/> : <Menu/>}</button>
    </header>
    {mobileOpen && <nav className="mobile-nav">{nav}<a href="#enquire" onClick={() => setMobileOpen(false)}>Get started <ArrowRight size={15}/></a><a className="mobile-promises" href="#promises" onClick={() => setMobileOpen(false)}><ShieldCheck size={16}/> Our promises</a><button className="mobile-student" type="button" onClick={() => { setMobileOpen(false); setStudentOpen(true) }}>Student portal</button><button className="mobile-admin" type="button" onClick={() => { setMobileOpen(false); setMentorOpen(true) }}>Mentor portal</button><button className="mobile-admin" type="button" onClick={() => { setMobileOpen(false); setAdminOpen(true) }}>Admin login</button></nav>}

    <main className="home-page-motion">
      <section className="parallax-story" data-parallax-story aria-label="Nexora cinematic introduction">
        <div className="story-sticky">
          <div className="story-panel">
            <div className="story-backdrop" aria-hidden="true">
              <span className="story-study-light"/>
              <span className="story-board"/>
              <span className="story-desk story-desk-back"/>
              <span className="story-desk story-desk-front"/>
              <span className="story-notebook"/>
              <span className="story-grain"/>
            </div>
            <div className="story-orbit" aria-hidden="true"><span/><span/><span/></div>
            <div className="story-scene story-intro">
              <span className="story-kicker">GUIDANCE FOR YOUR NEXT STEP</span>
              <img src="/nexora-logo.png?v=2" alt="Nexora"/>
              <small>LEARN · PREPARE · ACHIEVE</small>
            </div>
            <div className="story-scene story-first">
              <span className="story-kicker">A CLEARER WAY FORWARD</span>
              <h1>Direction for<br/><em>every learner.</em></h1>
              <p>Turn confusion into a practical next step with focused guidance built around your goals.</p>
            </div>
            <div className="story-scene story-second">
              <span className="story-kicker">ONE PLATFORM. EVERY PATHWAY.</span>
              <h2>Prepare for<br/><em>your future.</em></h2>
              <p>NEET, MHT-CET, JEE, Boards and career clarity — organised around where you are now.</p>
              <a href="#approach">Explore the Nexora approach <ArrowRight size={17}/></a>
            </div>
            <div className="story-scene story-final">
              <span className="story-kicker">YOUR NEXT CHAPTER STARTS HERE</span>
              <h2>Learn. Prepare.<br/><em>Achieve.</em></h2>
              <p>Move forward with a plan that feels clear, practical and truly yours.</p>
              <a className="story-cta" href="#enquire">Get started <ArrowUpRight size={17}/></a>
            </div>
            <div className="story-caption" aria-hidden="true"><span>NEXORA / 2027</span><span>SCROLL TO EXPLORE</span></div>
          </div>
          <div className="story-progress" aria-hidden="true"><span/></div>
        </div>
      </section>

      <section className="trust-strip" data-reveal data-parallax-section><div data-parallax-layer="0.025"><strong>01</strong><span>Understand your goal</span></div><div data-parallax-layer="-0.018"><strong>02</strong><span>Find your next step</span></div><div data-parallax-layer="0.025"><strong>03</strong><span>Keep moving forward</span></div></section>

      <section className="section approach" id="approach" data-parallax-section>
        <SectionTitle eyebrow="THE NEXORA APPROACH" title={<>A plan that starts<br/>with <em>you.</em></>} text="Every student starts from a different place. We begin by understanding yours, then help make the next step feel manageable."/>
        <div className="approach-grid">
          <article className="approach-card" data-reveal data-tilt data-parallax-layer="0.032"><span className="number">01 / LISTEN</span><div className="approach-icon"><MessageCircle/></div><h3>Understand the real question</h3><p>Your goals, current preparation, constraints and doubts come first.</p></article>
          <article className="approach-card featured" data-reveal data-tilt data-parallax-layer="0.055"><span className="number">02 / ORGANISE</span><div className="approach-icon"><BrainCircuit/></div><h3>Turn confusion into direction</h3><p>A structured first layer helps organise your situation and identify what needs attention.</p><span className="featured-label"><Sparkles size={13}/> AI-assisted</span></article>
          <article className="approach-card" data-reveal data-tilt data-parallax-layer="0.032"><span className="number">03 / SUPPORT</span><div className="approach-icon"><GraduationCap/></div><h3>Bring in a human mentor</h3><p>When a decision needs context or care, the process moves to human support.</p></article>
        </div>
      </section>

      <section className="section programs-section" id="programs" data-parallax-section>
        <SectionTitle eyebrow="WHERE YOU ARE MATTERS" title={<>Support for the stage<br/>you're <em>in.</em></>} text="Guidance for students exploring medical and engineering pathways. The right plan depends on your goals and current level."/>
        <div className="program-grid">{programs.map((p, i) => <article className="program-card" data-reveal data-tilt data-parallax-layer="0.04" key={p.tag}><div className="program-top"><span>{p.tag}</span><span className="program-index">0{i+1}</span></div><h3>{p.title}</h3><p>{p.desc}</p><ul>{p.points.map(point => <li key={point}><Check size={15}/>{point}</li>)}</ul><a href="#enquire">Talk about your goals <ArrowUpRight size={16}/></a></article>)}</div>
      </section>

      <section className="guide-section" id="nexora-guide" data-parallax-section>
        <div className="guide-copy" data-reveal="left" data-parallax-layer="0.022"><span className="eyebrow">MEET YOUR FIRST GUIDE</span><h2>Not sure where<br/>to <em>begin?</em></h2><p>Put your question into words. The Nexora Guide demo helps organise common preparation questions and point you towards a sensible next step.</p><div className="guide-note"><ShieldCheck size={18}/><span>For guidance only. Important decisions are reviewed with a human mentor.</span></div></div>
        <div className="chat-panel" data-reveal="right" data-tilt data-parallax-layer="-0.026"><div className="chat-head"><div className="chat-avatar"><Sparkles size={17}/></div><div><b>Nexora Guide</b><small><span/> Demo assistant · Always learning</small></div><span className="chat-beta">PREVIEW</span></div><div className="chat-body" aria-live="polite"><div className="chat-bubble bot">Hey! What are you working towards right now? Ask me about NEET, CET, JEE, Boards or your next step.</div>{guideLoading && <div className="chat-bubble bot chat-loading" role="status" aria-label="Nexora Guide is preparing a response"><span/><span/><span/><span className="visually-hidden">Nexora Guide is typing</span></div>}{guideAnswer && <><div className="chat-bubble user">{guideQuestion}</div><div className="chat-bubble bot chat-response">{guideAnswer}</div></>}</div><form className="chat-input" onSubmit={askGuide}><input value={question} onChange={e => setQuestion(e.target.value)} placeholder="e.g. How should I start NEET prep?" aria-label="Ask Nexora Guide" required disabled={guideLoading}/><button type="submit" aria-label={guideLoading ? 'Preparing answer' : 'Send question'} disabled={guideLoading}>{guideLoading ? <LoaderCircle size={18}/> : <ArrowRight size={18}/>}</button></form><p className="demo-disclaimer">This is a rule-based product preview, not a live AI service.</p></div>
      </section>

      <section className="section pilot-section" data-parallax-section>
        <div className="pilot-card" data-reveal data-tilt data-parallax-layer="-0.018"><div><span className="eyebrow">SMALL BY DESIGN</span><h2>Better guidance<br/>starts with <em>attention.</em></h2><p>Nexora is preparing a focused first cohort for 2027 medical and engineering aspirants. Share your details to register your interest. Availability and programme details will be confirmed by the team.</p><a href="#enquire" className="btn btn-primary">Register your interest <ArrowRight size={17}/></a></div>        <div className="pilot-stat"><span className="stat-orbit">N</span><strong>{vacanciesRemaining}</strong><small>ESTIMATED VACANCIES<br/>REMAINING</small><div className="vacancy-meter" role="meter" aria-label="Estimated pilot vacancies remaining" aria-valuemin={0} aria-valuemax={initialVacancies} aria-valuenow={vacanciesRemaining} aria-valuetext={`${vacanciesRemaining} of ${initialVacancies} vacancies remaining`}><span style={{ width: `${remainingVacancyPercent}%` }}/></div><span className="vacancy-meter-note">{enquiryCount} of {initialVacancies} enquiries</span><div className="stat-line"/></div></div>
      </section>

      <section className="section faq-section" id="faq" data-parallax-section><SectionTitle eyebrow="GOOD QUESTIONS" title={<>A little more <em>clarity.</em></>} text="A few things students often want to know before getting started."/><div className="faq-list" data-parallax-layer="-0.016">{faqs.map((f, i) => <div className={`faq-item ${openFaq === i ? 'active' : ''}`} key={f.q}><button onClick={() => setOpenFaq(openFaq === i ? -1 : i)} aria-expanded={openFaq === i} aria-controls={`faq-answer-${i}`}><span>{f.q}</span><ChevronDown size={19}/></button>{openFaq === i && <p id={`faq-answer-${i}`}>{f.a}</p>}</div>)}</div></section>

      <PromisesPage promises={promises}/>

      <section className="enquire-section" id="enquire" data-parallax-section>      <div className="enquire-inner"><div className="enquire-copy" data-reveal="left" data-parallax-layer="0.021"><span className="eyebrow">YOUR NEXT STEP STARTS HERE</span><h2>Let's make the<br/>next move <em>clear.</em></h2><p>Submitting saves your enquiry on the Nexora server and opens a prefilled WhatsApp draft. Review and press Send in WhatsApp to contact the team.</p><div className="contact-points"><span><Check size={16}/> No admission guarantees</span><span><Check size={16}/> Student-first guidance</span><span><Check size={16}/> Human follow-up pathway</span></div></div>
        <div className="form-card" data-reveal="right" data-tilt data-parallax-layer="-0.025">{submitted ? <div className="success-state"><div className="success-icon"><Check size={27}/></div><h3>WhatsApp is ready</h3><p>Your enquiry is saved on the Nexora server. Review the prefilled WhatsApp message and press Send to contact Nexora.</p><button className="btn btn-primary" onClick={() => setSubmitted(false)}>Submit another <ArrowRight size={16}/></button></div> : <form onSubmit={submitLead}><h3>Register your interest</h3><p className="form-subtitle">A few details to get the conversation started.</p>{serverStatusError && <p className="student-form-error" role="alert">Server connection problem: {serverStatusError}</p>}{enquiryError && <p className="student-form-error" role="alert">{enquiryError}</p>}<div className="field"><label htmlFor="name">Full name</label><input id="name" value={form.name} onChange={e => { e.target.setCustomValidity(''); update('name', e.target.value) }} placeholder="Your name" required/></div><div className="form-row"><div className="field"><label htmlFor="email">Email address</label><input id="email" type="email" value={form.email} onChange={e => update('email', e.target.value)} placeholder="you@email.com" required/></div><div className="field"><label htmlFor="phone">Mobile number</label><input id="phone" inputMode="numeric" maxLength="10" pattern="[6-9][0-9]{9}" title="Enter a 10-digit Indian mobile number starting with 6-9" value={form.phone} onChange={e => update('phone', e.target.value.replace(/\D/g, '').slice(0,10))} placeholder="10-digit Indian mobile number" required/></div></div><div className="form-row"><div className="field"><label htmlFor="class">Current class</label><select id="class" value={form.classLevel} onChange={e => update('classLevel', e.target.value)}><option>Class 11</option><option>Class 12</option><option>12th passed</option></select></div><div className="field"><label htmlFor="exam">Primary focus</label><select id="exam" value={form.exam} onChange={e => update('exam', e.target.value)}><option>NEET</option><option>MHT-CET</option><option>JEE</option><option>Boards</option><option>Not sure yet</option></select></div></div><div className="field"><label htmlFor="city">City / district</label><input id="city" value={form.city} onChange={e => update('city', e.target.value)} placeholder="e.g. Nagpur"/></div><div className="field"><label htmlFor="goal">What would you like help with? <span>(optional)</span></label><textarea id="goal" rows="3" value={form.goal} onChange={e => update('goal', e.target.value)} placeholder="Tell us about your goal or current challenge..."/></div><label className="consent"><input type="checkbox" checked={form.consent} onChange={e => update('consent', e.target.checked)} required/><span>I consent to save these details with Nexora and be contacted about the guidance programme. WhatsApp will open with a draft that I can review before sending.</span></label><button className="btn btn-primary submit-btn" type="submit" disabled={enquirySubmitting}>{enquirySubmitting ? 'Saving enquiry…' : 'Send enquiry'} {enquirySubmitting ? <LoaderCircle size={17}/> : <ArrowRight size={17}/>}</button><small className="privacy-note"><ShieldCheck size={13}/> Saves enquiry to the server · Opens WhatsApp draft for review</small></form>}</div>
      </div></section>
    </main>

    <footer className="footer"><div className="footer-main" data-reveal><a className="brand footer-brand" href="/" aria-label="Nexora home"><img className="brand-logo" src="/nexora-logo.png?v=2" alt="Nexora logo: Learn, Prepare, Achieve" /></a><p>Your next step, made clearer.</p><div className="footer-links"><a href="#approach">Approach</a><a href="#programs">Guidance</a><a href="#faq">FAQs</a><a href="#enquire">Contact</a><a className="footer-promise-link" href="#promises">Our promises</a></div></div><div className="footer-contact" data-reveal><strong>Contact</strong><span>{contactInfo.name}</span><a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a><a href={`tel:${contactInfo.phoneLink}`}>{contactInfo.phone}</a></div><div className="footer-bottom" data-reveal><span>© {new Date().getFullYear()} Nexora. All rights reserved.</span><span>Guidance, not guarantees.</span><button onClick={() => setMentorOpen(true)} className="admin-toggle">Mentor portal</button><button onClick={() => setAdminOpen(true)} className="admin-toggle">Admin</button></div></footer>
    <AdminDashboard open={adminOpen} promises={promises} onClose={() => setAdminOpen(false)} onLeadsChange={updateEnquiryCount} onSavePromises={savePromises}/>
    <MentorDashboard open={mentorOpen} onClose={() => setMentorOpen(false)}/>
    {studentOpen && <StudentDashboard onClose={() => setStudentOpen(false)}/>}
    {!adminOpen && !mentorOpen && !studentOpen && <NexoraMascot context="home" onEnquiry={submitMascotEnquiry} saving={enquirySubmitting}/>}
  </div>
}

export default App
