import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, BrainCircuit, Check, ChevronDown, GraduationCap, LoaderCircle, Menu, MessageCircle, ShieldCheck, Sparkles, X } from 'lucide-react'
import AdminDashboard from './AdminDashboard'
import MentorDashboard from './MentorDashboard'
import StudentDashboard from './StudentDashboard'
import PromisesPage from './PromisesPage'
import SectionTitle from './SectionTitle'
import NexoraMascot from './NexoraMascot'
import TeamPage from './TeamPage'
import JoinUsPage from './JoinUsPage'
import { contactInfo } from './contactInfo'
import { defaultPromises } from './promiseData'
import { programs, faqs } from './site'
import { apiRequest } from './api'

const initialForm = { name: '', email: '', phone: '', classLevel: 'Class 11', exam: 'Not sure yet', city: '', goal: '', consent: false }
const initialVacancies = 20
const promisesStorageKey = 'nexora_promises'
const whatsappNumber = '919834914247'
const homeParticleOrbits = [
  { className: 'home-particle-orbit home-particle-orbit-outer', count: 72, radius: 310 },
  { className: 'home-particle-orbit home-particle-orbit-inner', count: 56, radius: 280 },
].map(orbit => ({
  ...orbit,
  particles: Array.from({ length: orbit.count }, (_, index) => {
    const angle = index * 2.399963229728653
    const radius = orbit.radius + ((index * 17) % 25) - 12
    return {
      cx: 300 + Math.cos(angle) * radius,
      cy: 260 + Math.sin(angle) * radius * .94,
      r: 1.1 + (index % 4) * .55,
      opacity: .35 + (index % 6) * .1,
    }
  }),
}))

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
  const [route, setRoute] = useState(window.location.pathname)
  const isTeamRoute = route === '/team'
  const isJoinRoute = route === '/join-us' || route.startsWith('/join-us/')
  const joinSlug = route.startsWith('/join-us/') ? route.slice('/join-us/'.length).replace(/\/$/, '') : ''
  const [introState, setIntroState] = useState(isTeamRoute || isJoinRoute ? 'done' : 'entering')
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

  const navigate = useCallback((event, href) => {
    if (event?.button !== undefined && event.button !== 0) return
    if (event?.metaKey || event?.ctrlKey || event?.shiftKey || event?.altKey) return
    event?.preventDefault()
    setMobileOpen(false)

    const [pathname, hash] = href.split('#')
    if (pathname || href.startsWith('/')) {
      window.history.pushState({}, '', href)
      setRoute(pathname || '/')
      window.requestAnimationFrame(() => {
        if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' })
        else window.scrollTo({ top: 0, behavior: 'smooth' })
      })
    }
  }, [])

  useEffect(() => {
    const handlePopState = () => setRoute(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    const teamPage = route === '/team'
    const joinPage = route === '/join-us' || route.startsWith('/join-us/')
    const canonicalUrl = teamPage
      ? 'https://nexoraedu.live/team'
      : joinPage
      ? `https://nexoraedu.live${route}`
      : 'https://nexoraedu.live/'
    const description = teamPage
      ? 'Meet the Nexora team bringing together technology, creativity, strategy, and dedication to support student success.'
      : joinPage
      ? 'Explore Nexora opportunities and join a team building more accessible education.'
      : 'Nexora — practical guidance for your next academic step.'

    document.title = teamPage
      ? 'Our Team | Nexora'
      : joinPage
      ? 'Join Us | Nexora'
      : 'Nexora | Your next step, made clearer'

    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }
    canonical.setAttribute('href', canonicalUrl)

    let descriptionMeta = document.querySelector('meta[name="description"]')
    if (!descriptionMeta) {
      descriptionMeta = document.createElement('meta')
      descriptionMeta.setAttribute('name', 'description')
      document.head.appendChild(descriptionMeta)
    }
    descriptionMeta.setAttribute('content', description)
  }, [route])

  useEffect(() => {
    window.requestAnimationFrame(() => {
      if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
      else if (isTeamRoute || isJoinRoute) window.scrollTo({ top: 0 })
    })
  }, [isTeamRoute])

  useEffect(() => {
    if (isTeamRoute || isJoinRoute) {
      setIntroState('done')
      return
    }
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
  }, [isTeamRoute])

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

  async function askGuide(e) {
    e.preventDefault()
    const questionText = question.trim()
    if (!questionText || guideLoading) return
    setGuideQuestion(questionText)
    setGuideAnswer('')
    setGuideLoading(true)
    if (guideTimerRef.current) window.clearTimeout(guideTimerRef.current)
    try {
      const result = await apiRequest('/api/guide/answer', {
        method: 'POST',
        timeoutMs: 10000,
        body: JSON.stringify({ message: questionText, language: 'English', webSearch: true }),
      })
      setGuideAnswer(result.answer || 'I could not prepare a complete answer. Please ask the question again or use the student portal.')
    } catch (answerError) {
      setGuideAnswer(answerError.status === 429
        ? 'The public guide is temporarily busy. Please wait a minute and try again, or open the student portal for more help.'
        : 'I could not complete that answer in time. Please try a more specific question or use the student portal.')
    } finally {
      setGuideLoading(false)
      guideTimerRef.current = null
    }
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

  const nav = <>
    <a href={isTeamRoute ? '/#approach' : '#approach'} onClick={isTeamRoute ? event => navigate(event, '/#approach') : () => setMobileOpen(false)}>Our approach</a>
    <a href="/team" onClick={event => navigate(event, '/team')}>Team</a>
    <a href="/join-us" onClick={event => navigate(event, '/join-us')}>Join Us</a>
    <a href={isTeamRoute ? '/#programs' : '#programs'} onClick={isTeamRoute ? event => navigate(event, '/#programs') : () => setMobileOpen(false)}>Guidance</a>
    <a href={isTeamRoute ? '/#faq' : '#faq'} onClick={isTeamRoute ? event => navigate(event, '/#faq') : () => setMobileOpen(false)}>FAQs</a>
  </>

  return <div className={`app-shell ${isTeamRoute ? 'team-route' : ''}`}>
    <div className="home-scroll-progress" aria-hidden="true"><span/></div>
    <div className="nexora-fixed-backdrop" aria-hidden="true">
      <div className="nexora-classroom-image"/>
      <div className="nexora-glass-haze"/>
      <div className="nexora-water-drops">
        <i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/>
      </div>
      <div className="nexora-glass-grain"/>
    </div>
    {introState !== 'done' && <div className={`page-intro ${introState === 'leaving' ? 'is-leaving' : ''}`} role="status" aria-label="Nexora introduction">
      <button className="page-intro-skip" type="button" onClick={skipIntro}>Skip intro</button>
      <div className="page-intro-grain" aria-hidden="true"/>
      <div className="page-intro-ribbons" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/></div>
      <div className="page-intro-opening page-intro-stage" aria-hidden="true">
        <div><small>Introducing</small><img src="/nexora-logo.png?v=3" alt="Nexora — Learn, Prepare, Achieve"/></div>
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
        <img src="/nexora-logo-header.png?v=1" alt="Nexora — Learn, Prepare, Achieve"/>
      </div>
      <div className="page-intro-progress" aria-hidden="true"><span/></div>
    </div>}
    <header className="site-header">
      <a className="brand" href="/" onClick={event => navigate(event, '/')} aria-label="Nexora home"><img className="brand-logo" src="/nexora-logo-header.png?v=1" alt="Nexora logo: Learn, Prepare, Achieve" /></a>
      <nav className="desktop-nav">{nav}</nav>
      <a className="header-promises" href={isTeamRoute ? '/#promises' : '#promises'} onClick={isTeamRoute ? event => navigate(event, '/#promises') : undefined}><ShieldCheck size={15}/> Our promises</a>
      <button className="header-student" type="button" onClick={() => setStudentOpen(true)}>Student portal</button>
      <button className="header-admin" type="button" onClick={() => setMentorOpen(true)}>Mentor portal</button>
      <button className="header-admin" type="button" onClick={() => setAdminOpen(true)}>Admin login</button>
      <a className="header-cta" href={isTeamRoute ? '/#enquire' : '#enquire'} onClick={isTeamRoute ? event => navigate(event, '/#enquire') : undefined}>Get started <ArrowUpRight size={16}/></a>
      <button className="menu-toggle" aria-label="Toggle menu" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X/> : <Menu/>}</button>
    </header>
    {mobileOpen && <nav className="mobile-nav">{nav}<a href={isTeamRoute ? '/#enquire' : '#enquire'} onClick={isTeamRoute ? event => navigate(event, '/#enquire') : () => setMobileOpen(false)}>Get started <ArrowRight size={15}/></a><a className="mobile-promises" href={isTeamRoute ? '/#promises' : '#promises'} onClick={isTeamRoute ? event => navigate(event, '/#promises') : () => setMobileOpen(false)}><ShieldCheck size={16}/> Our promises</a><button className="mobile-student" type="button" onClick={() => { setMobileOpen(false); setStudentOpen(true) }}>Student portal</button><button className="mobile-admin" type="button" onClick={() => { setMobileOpen(false); setMentorOpen(true) }}>Mentor portal</button><button className="mobile-admin" type="button" onClick={() => { setMobileOpen(false); setAdminOpen(true) }}>Admin login</button></nav>}

    {isTeamRoute ? <TeamPage onNavigateHome={event => navigate(event, '/')}/> : isJoinRoute ? <JoinUsPage slug={joinSlug} onNavigate={navigate}/> : <main className="home-page-motion">
      <section className="home-hero" aria-labelledby="home-hero-title">
        <div className="home-hero-copy" data-reveal="left">
          <span className="home-hero-kicker"><span/> GUIDANCE FOR YOUR NEXT STEP</span>
          <h1 id="home-hero-title">Make your next move <em>clear.</em></h1>
          <p>Personalised study guidance, practical plans, and human support for the path ahead — all shaped around where you are now.</p>
          <div className="home-hero-actions">
            <a className="home-primary-link" href="#enquire">Talk about your goals <ArrowUpRight size={17}/></a>
            <a className="home-secondary-link" href="#approach">Explore how it works <ArrowRight size={16}/></a>
          </div>
          <div className="home-hero-proof"><span><Check size={15}/> Student-first guidance</span><span><ShieldCheck size={15}/> Human support when it matters</span></div>
        </div>
        <div className="home-hero-art" data-reveal="right" aria-label="Preview of a personalized student study plan">
          <div className="home-art-glow" aria-hidden="true"/>
          <svg className="home-particle-field" viewBox="0 0 600 520" aria-hidden="true" focusable="false">
            {homeParticleOrbits.map(orbit => <g className={orbit.className} key={orbit.className}>
              {orbit.particles.map((particle, index) => <circle key={index} {...particle}/>)}
            </g>)}
          </svg>
          <svg className="home-network" viewBox="0 0 600 520" aria-hidden="true" focusable="false">
            <path d="M38 118C126 34 174 56 241 123S375 193 558 75"/>
            <path d="M14 334C130 252 185 275 254 333S412 391 585 283"/>
            <path d="M80 492C151 401 207 421 278 463S422 478 520 405"/>
            <path d="M86 46C167 161 141 244 81 321S89 432 154 489"/>
            <path d="M520 42C446 134 452 222 513 289S514 398 451 475"/>
            <circle className="home-network-node node-one" cx="38" cy="118" r="5"/>
            <circle className="home-network-node node-two" cx="558" cy="75" r="5"/>
            <circle className="home-network-node node-three" cx="14" cy="334" r="5"/>
            <circle className="home-network-node node-four" cx="585" cy="283" r="5"/>
            <circle className="home-network-runner" cx="84" cy="91" r="4"/>
            <circle className="home-network-runner runner-two" cx="536" cy="309" r="3"/>
          </svg>
          <div className="home-plan-card">
            <div className="home-plan-top"><span className="home-plan-mark"><Sparkles size={16}/></span><span><strong>Your study space</strong><small>A plan that moves with you</small></span><span className="home-plan-menu">•••</span></div>
            <div className="home-plan-greeting"><span>THIS WEEK</span><strong>Small steps. Real progress.</strong><p>A focused plan for your next study session.</p></div>
            <div className="home-plan-progress"><div><span>Weekly focus</span><strong>68%</strong></div><span className="home-plan-track"><i/></span></div>
            <div className="home-plan-tasks">
              <span className="home-plan-task is-done"><i><Check size={12}/></i><span><strong>Review motion and forces</strong><small>Physics · 25 min</small></span></span>
              <span className="home-plan-task"><i/><span><strong>Practice organic reactions</strong><small>Chemistry · 30 min</small></span></span>
              <span className="home-plan-task"><i/><span><strong>Check in with your mentor</strong><small>Guidance · whenever you need</small></span></span>
            </div>
            <div className="home-plan-footer"><span><BrainCircuit size={15}/> A little structure goes a long way</span><span>→</span></div>
          </div>
          <div className="home-floating-note"><span><GraduationCap size={16}/></span><span><strong>Made for your path</strong><small>NEET · JEE · MHT-CET · Boards</small></span></div>
        </div>
        <div className="home-hero-bottom" aria-hidden="true"><span>LEARN</span><i/><span>PREPARE</span><i/><span>ACHIEVE</span></div>
      </section>

      <section className="trust-strip" data-reveal aria-label="How Nexora helps"><div><strong>01</strong><span>Understand your goal</span></div><div><strong>02</strong><span>Find your next step</span></div><div><strong>03</strong><span>Keep moving forward</span></div></section>

      <section className="section approach" id="approach">
        <SectionTitle eyebrow="THE NEXORA APPROACH" title={<>A plan that starts<br/>with <em>you.</em></>} text="Every student starts from a different place. We begin by understanding yours, then help make the next step feel manageable."/>
        <div className="nexora-bento-grid">
          <article className="glass-bento glass-bento-wide" data-reveal>
            <div className="glass-bento-heading"><span className="number">01 / PERSONALISE</span><span className="bento-status"><i/> Built around you</span></div>
            <h3>A learning plan for your exact stage.</h3>
            <p>Goals, current preparation and available time are organised into a clear next step.</p>
            <div className="bento-subject-stack" aria-label="Supported subjects">
              <span><BrainCircuit size={16}/> Physics</span>
              <span>Chemistry</span>
              <span>Mathematics</span>
              <span>Biology</span>
              <span>Boards</span>
            </div>
          </article>

          <article className="glass-bento glass-bento-talent" data-reveal>
            <div className="glass-bento-heading"><span className="number">02 / CONNECT</span><span className="bento-status"><i/> Mentor reviewed</span></div>
            <h3>AI guidance, human context.</h3>
            <p>Move from a first answer to thoughtful support when a decision needs it.</p>
            <div className="bento-network" aria-label="A network of Nexora guidance">
              <div className="bento-person person-a">A</div>
              <div className="bento-person person-b">R</div>
              <div className="bento-person person-c">S</div>
              <div className="bento-person person-d">N</div>
              <div className="bento-person person-e">M</div>
              <div className="bento-core"><Sparkles size={22}/></div>
              <i className="bento-line line-a"/><i className="bento-line line-b"/><i className="bento-line line-c"/><i className="bento-line line-d"/>
            </div>
          </article>

          <article className="glass-bento glass-bento-feature" data-reveal>
            <div className="bento-feature-icon"><GraduationCap size={18}/></div>
            <h3>Human mentor support</h3>
            <p>Clear context for difficult decisions, study blocks and next steps.</p>
          </article>

          <article className="glass-bento glass-bento-feature bento-progress-card" data-reveal>
            <div className="bento-feature-icon"><BrainCircuit size={18}/></div>
            <h3>Practical progress</h3>
            <p>Focused tasks, useful check-ins and a plan you can keep following.</p>
            <div className="bento-progress"><span><i/></span><strong>68%</strong></div>
          </article>

          <article className="glass-bento glass-bento-action" data-reveal>
            <a href="#enquire" aria-label="Register your Nexora interest">
              <span className="bento-action-button">Register interest <ArrowUpRight size={17}/></span>
              <strong>Take the next step with clarity.</strong>
              <small>Join the first Nexora cohort</small>
            </a>
          </article>
        </div>
      </section>

      <section className="section programs-section" id="programs">
        <SectionTitle eyebrow="WHERE YOU ARE MATTERS" title={<>Support for the stage<br/>you're <em>in.</em></>} text="Guidance for students exploring medical and engineering pathways. The right plan depends on your goals and current level."/>
        <div className="program-grid">{programs.map((p, i) => <article className="program-card" data-reveal key={p.tag}><div className="program-top"><span>{p.tag}</span><span className="program-index">0{i+1}</span></div><h3>{p.title}</h3><p>{p.desc}</p><ul>{p.points.map(point => <li key={point}><Check size={15}/>{point}</li>)}</ul><a href="#enquire">Talk about your goals <ArrowUpRight size={16}/></a></article>)}</div>
      </section>

      <section className="team-teaser" id="team" aria-labelledby="team-teaser-title" data-reveal>
        <div className="team-teaser-copy">
          <span className="eyebrow">THE PEOPLE BEHIND NEXORA</span>
          <h2 id="team-teaser-title">The people behind<br/><em>Nexora.</em></h2>
          <p className="team-teaser-subtitle">Meet the minds, passion and dedication driving our vision forward.</p>
          <p className="team-teaser-description">Different skills. Different perspectives. One shared vision. Together, we're building a better learning experience for every student.</p>
        </div>
        <a className="team-teaser-link" href="/team" onClick={event => navigate(event, '/team')} aria-label="Meet Our Team">
          <span>Meet Our Team</span><ArrowRight size={17}/>
        </a>
        <div className="team-teaser-people" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>
      </section>

      <section className="guide-section" id="nexora-guide">
        <div className="guide-copy" data-reveal="left"><span className="eyebrow">MEET YOUR FIRST GUIDE</span><h2>Not sure where<br/>to <em>begin?</em></h2><p>Put your question into words. The Nexora Guide demo helps organise common preparation questions and point you towards a sensible next step.</p><div className="guide-note"><ShieldCheck size={18}/><span>For guidance only. Important decisions are reviewed with a human mentor.</span></div></div>
        <div className="chat-panel" data-reveal="right">        <div className="chat-head"><div className="chat-avatar"><Sparkles size={17}/></div><div><b>Nexora Guide</b><small><span/> Live academic assistant</small></div><span className="chat-beta">BETA</span></div><div className="chat-body" aria-live="polite"><div className="chat-bubble bot">Hey! Ask about a Class 11 or 12 concept, NEET, CET, JEE, Boards or your next step.</div>{guideLoading && <div className="chat-bubble bot chat-loading" role="status" aria-label="Nexora Guide is preparing a response"><span/><span/><span/><span className="visually-hidden">Nexora Guide is typing</span></div>}{guideAnswer && <><div className="chat-bubble user">{guideQuestion}</div><div className="chat-bubble bot chat-response">{guideAnswer}</div></>}</div><form className="chat-input" onSubmit={askGuide}><input value={question} onChange={e => setQuestion(e.target.value)} placeholder="e.g. Explain Newton's laws" aria-label="Ask Nexora Guide" required disabled={guideLoading}/><button type="submit" aria-label={guideLoading ? 'Preparing answer' : 'Send question'} disabled={guideLoading}>{guideLoading ? <LoaderCircle size={18}/> : <ArrowRight size={18}/>}</button></form><p className="demo-disclaimer">AI guidance can contain errors. Verify official syllabus and admission details.</p></div>
      </section>

      <section className="section pilot-section">
        <div className="pilot-card" data-reveal><div><span className="eyebrow">SMALL BY DESIGN</span><h2>Better guidance<br/>starts with <em>attention.</em></h2><p>Nexora is preparing a focused first cohort for 2027 medical and engineering aspirants. Share your details to register your interest. Availability and programme details will be confirmed by the team.</p><a href="#enquire" className="btn btn-primary">Register your interest <ArrowRight size={17}/></a></div>        <div className="pilot-stat"><span className="stat-orbit">N</span><strong data-motion-counter>{vacanciesRemaining}</strong><small>ESTIMATED VACANCIES<br/>REMAINING</small><div className="vacancy-meter" role="meter" aria-label="Estimated pilot vacancies remaining" aria-valuemin={0} aria-valuemax={initialVacancies} aria-valuenow={vacanciesRemaining} aria-valuetext={`${vacanciesRemaining} of ${initialVacancies} vacancies remaining`}><span style={{ width: `${remainingVacancyPercent}%` }}/></div><span className="vacancy-meter-note">{enquiryCount} of {initialVacancies} enquiries</span><div className="stat-line"/></div></div>
      </section>

      <section className="section faq-section" id="faq"><SectionTitle eyebrow="GOOD QUESTIONS" title={<>A little more <em>clarity.</em></>} text="A few things students often want to know before getting started."/><div className="faq-list">{faqs.map((f, i) => <div className={`faq-item ${openFaq === i ? 'active' : ''}`} key={f.q}><button onClick={() => setOpenFaq(openFaq === i ? -1 : i)} aria-expanded={openFaq === i} aria-controls={`faq-answer-${i}`}><span>{f.q}</span><ChevronDown size={19}/></button>{openFaq === i && <p id={`faq-answer-${i}`}>{f.a}</p>}</div>)}</div></section>

      <PromisesPage promises={promises}/>

      <section className="enquire-section" id="enquire">
        <div className="enquire-inner">
          <div className="enquire-copy" data-reveal="left">
            <span className="eyebrow">YOUR NEXT STEP STARTS HERE</span>
            <h2>Let's make the<br/>next move <em>clear.</em></h2>
            <p>Submitting saves your enquiry on the Nexora server and opens a prefilled WhatsApp draft. Review and press Send in WhatsApp to contact the team.</p>
            <div className="contact-points">
              <span><Check size={16}/> No admission guarantees</span>
              <span><Check size={16}/> Student-first guidance</span>
              <span><Check size={16}/> Human follow-up pathway</span>
            </div>
          </div>
          <div className="form-card" data-reveal="right">
            {submitted ? <div className="success-state">
              <div className="success-icon"><Check size={27}/></div>
              <h3>WhatsApp is ready</h3>
              <p>Your enquiry is saved on the Nexora server. Review the prefilled WhatsApp message and press Send to contact Nexora.</p>
              <button className="btn btn-primary" onClick={() => setSubmitted(false)}>Submit another <ArrowRight size={16}/></button>
            </div> : <form onSubmit={submitLead}>
              <h3>Register your interest</h3>
              <p className="form-subtitle">A few details to get the conversation started.</p>
              {serverStatusError && <p className="student-form-error" role="alert">Server connection problem: {serverStatusError}</p>}
              {enquiryError && <p className="student-form-error" role="alert">{enquiryError}</p>}
              <div className="field">
                <label htmlFor="name">Full name</label>
                <input id="name" value={form.name} onChange={e => { e.target.setCustomValidity(''); update('name', e.target.value) }} placeholder="Your name" required/>
              </div>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="email">Email address</label>
                  <input id="email" type="email" value={form.email} onChange={e => update('email', e.target.value)} placeholder="you@email.com" required/>
                </div>
                <div className="field">
                  <label htmlFor="phone">Mobile number</label>
                  <input id="phone" inputMode="numeric" maxLength="10" pattern="[6-9][0-9]{9}" title="Enter a 10-digit Indian mobile number starting with 6-9" value={form.phone} onChange={e => update('phone', e.target.value.replace(/\D/g, '').slice(0,10))} placeholder="10-digit Indian mobile number" required/>
                </div>
              </div>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="class">Current class</label>
                  <select id="class" value={form.classLevel} onChange={e => update('classLevel', e.target.value)}><option>Class 11</option><option>Class 12</option><option>12th passed</option></select>
                </div>
                <div className="field">
                  <label htmlFor="exam">Primary focus</label>
                  <select id="exam" value={form.exam} onChange={e => update('exam', e.target.value)}><option>NEET</option><option>MHT-CET</option><option>JEE</option><option>Boards</option><option>Not sure yet</option></select>
                </div>
              </div>
              <div className="field">
                <label htmlFor="city">City / district</label>
                <input id="city" value={form.city} onChange={e => update('city', e.target.value)} placeholder="e.g. Nagpur"/>
              </div>
              <div className="field">
                <label htmlFor="goal">What would you like help with? <span>(optional)</span></label>
                <textarea id="goal" rows="3" value={form.goal} onChange={e => update('goal', e.target.value)} placeholder="Tell us about your goal or current challenge..."/>
              </div>
              <label className="consent">
                <input type="checkbox" checked={form.consent} onChange={e => update('consent', e.target.checked)} required/>
                <span>I consent to save these details with Nexora and be contacted about the guidance programme. WhatsApp will open with a draft that I can review before sending.</span>
              </label>
              <button className="btn btn-primary submit-btn" type="submit" disabled={enquirySubmitting}>{enquirySubmitting ? 'Saving enquiry…' : 'Send enquiry'} {enquirySubmitting ? <LoaderCircle size={17}/> : <ArrowRight size={17}/>}</button>
              <small className="privacy-note"><ShieldCheck size={13}/> Saves enquiry to the server · Opens WhatsApp draft for review</small>
            </form>}
          </div>
        </div>
      </section>

    </main>}

    <footer className="footer">
      <div className="footer-main" data-reveal>
        <a className="brand footer-brand" href="/" onClick={event => navigate(event, '/')} aria-label="Nexora home"><img className="brand-logo" src="/nexora-logo.png?v=3" alt="Nexora logo: Learn, Prepare, Achieve" /></a>
        <p>Your next step, made clearer.</p>
        <div className="footer-links">
          <a href={isTeamRoute ? '/#approach' : '#approach'} onClick={isTeamRoute ? event => navigate(event, '/#approach') : undefined}>Approach</a>
          <a href="/team" onClick={event => navigate(event, '/team')}>Team</a>
          <a href={isTeamRoute ? '/#programs' : '#programs'} onClick={isTeamRoute ? event => navigate(event, '/#programs') : undefined}>Guidance</a>
          <a href={isTeamRoute ? '/#faq' : '#faq'} onClick={isTeamRoute ? event => navigate(event, '/#faq') : undefined}>FAQs</a>
          <a href={isTeamRoute ? '/#enquire' : '#enquire'} onClick={isTeamRoute ? event => navigate(event, '/#enquire') : undefined}>Contact</a>
          <a className="footer-promise-link" href={isTeamRoute ? '/#promises' : '#promises'} onClick={isTeamRoute ? event => navigate(event, '/#promises') : undefined}>Our promises</a>
        </div>
      </div>
      <div className="footer-contact" data-reveal><strong>Contact</strong><span>{contactInfo.name}</span><a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a><a href={`tel:${contactInfo.phoneLink}`}>{contactInfo.phone}</a></div>
      <div className="footer-bottom"><span>Guidance, not guarantees.</span><button onClick={() => setMentorOpen(true)} className="admin-toggle">Mentor portal</button><button onClick={() => setAdminOpen(true)} className="admin-toggle">Admin</button><span className="footer-copyright">© 2026 NexoraEdu (nexoraedu.live) | All Rights Reserved.</span></div>
    </footer>

    <AdminDashboard open={adminOpen} promises={promises} onClose={() => setAdminOpen(false)} onLeadsChange={updateEnquiryCount} onSavePromises={savePromises}/>
    <MentorDashboard open={mentorOpen} onClose={() => setMentorOpen(false)}/>
    {studentOpen && <StudentDashboard onClose={() => setStudentOpen(false)}/>}
    {!isTeamRoute && !isJoinRoute && !adminOpen && !mentorOpen && !studentOpen && <NexoraMascot context="home" onEnquiry={submitMascotEnquiry} saving={enquirySubmitting}/>}
  </div>
}

export default App
