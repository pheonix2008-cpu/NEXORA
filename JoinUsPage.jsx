import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, Building2, Check, ChevronDown, Clock3, GraduationCap, HeartHandshake, MapPin, Search, Upload, Users } from 'lucide-react'
import { apiRequest } from './api'

const categories = [
  { name: 'Core Team', icon: Users, text: 'Long-term ownership, ambitious responsibilities and a chance to help shape Nexora.' },
  { name: 'Internships', icon: GraduationCap, text: 'Practical experience, guided learning and meaningful work for students and emerging professionals.' },
  { name: 'Volunteering', icon: HeartHandshake, text: 'Contribute your knowledge, time and creativity to a mission that matters.' },
]

const benefits = [
  ['Real Impact', 'Contribute to a platform working to make education smarter, more accessible and meaningful.', Building2],
  ['Learn and Grow', 'Develop practical skills and gain real-world experience.', GraduationCap],
  ['Creative Freedom', 'Bring your ideas to life and experiment with innovative solutions.', SparkIcon],
  ['Collaboration', 'Work alongside ambitious and passionate individuals.', Users],
  ['Ownership', 'Take responsibility, make decisions and contribute meaningfully.', BriefcaseBusiness],
  ['Build From the Ground Up', 'Experience the journey of building an early-stage startup.', ArrowUpRight],
]

function SparkIcon({ size = 20 }) {
  return <span className="join-spark-icon" style={{ width: size, height: size }} aria-hidden="true">✦</span>
}

function opportunityMatchesFilters(opportunity, category, department, arrangement, employment, search) {
  return (!category || opportunity.category === category)
    && (!department || opportunity.department === department)
    && (!arrangement || opportunity.workArrangement === arrangement)
    && (!employment || opportunity.employmentType === employment)
    && (!search || opportunity.title.toLowerCase().includes(search.toLowerCase()))
}

function JoinUsPage({ slug, onNavigate }) {
  const [opportunities, setOpportunities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [category, setCategory] = useState('')
  const [department, setDepartment] = useState('')
  const [arrangement, setArrangement] = useState('')
  const [employment, setEmployment] = useState('')
  const [search, setSearch] = useState('')
  const [selectedOpportunity, setSelectedOpportunity] = useState(null)
  const [applying, setApplying] = useState(false)
  const [applicationSuccess, setApplicationSuccess] = useState('')
  const [applicationError, setApplicationError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    apiRequest('/api/join-us/opportunities')
      .then(result => { if (active) setOpportunities(result.opportunities || []) })
      .catch(fetchError => { if (active) setError(fetchError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!slug) {
      setSelectedOpportunity(null)
      document.title = 'Join Us | Nexora'
      return
    }
    let active = true
    apiRequest(`/api/join-us/opportunities/${encodeURIComponent(slug)}`)
      .then(result => {
        if (!active) return
        setSelectedOpportunity(result.opportunity)
        document.title = `${result.opportunity.title} | Join Nexora`
      })
      .catch(fetchError => {
        if (active) setError(fetchError.message)
      })
    return () => { active = false }
  }, [slug])

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.isIntersecting && entry.target.classList.add('is-visible'))
    }, { threshold: .12 })
    document.querySelectorAll('[data-join-reveal]').forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [slug, opportunities])

  const departments = useMemo(() => [...new Set(opportunities.map(item => item.department).filter(Boolean))], [opportunities])
  const arrangements = useMemo(() => [...new Set(opportunities.map(item => item.workArrangement).filter(Boolean))], [opportunities])
  const employmentTypes = useMemo(() => [...new Set(opportunities.map(item => item.employmentType).filter(Boolean))], [opportunities])
  const filtered = opportunities.filter(item => opportunityMatchesFilters(item, category, department, arrangement, employment, search))

  function chooseCategory(name) {
    setCategory(current => current === name ? '' : name)
    document.getElementById('join-opportunities')?.scrollIntoView({ behavior: 'smooth' })
  }

  async function submitApplication(event) {
    event.preventDefault()
    setApplicationError('')
    setApplicationSuccess('')
    if (!event.currentTarget.reportValidity()) return
    const form = event.currentTarget
    const formData = new FormData(form)
    formData.set('opportunityId', selectedOpportunity.id)
    const customAnswers = {}
    selectedOpportunity.customQuestions?.forEach(question => {
      customAnswers[question.id] = formData.get(`custom-${question.id}`) || ''
    })
    formData.set('customAnswers', JSON.stringify(customAnswers))
    setApplying(true)
    try {
      const response = await fetch('/api/join-us/applications', { method: 'POST', body: formData, credentials: 'same-origin' })
      const payload = await response.json().catch(() => null)
      if (!response.ok) throw new Error(payload?.error || 'Your application could not be submitted.')
      setApplicationSuccess(payload.applicationReferenceId)
      form.reset()
    } catch (submitError) {
      setApplicationError(submitError.message)
    } finally {
      setApplying(false)
    }
  }

  if (slug) {
    if (error) return <main className="join-page join-detail-page"><section className="join-empty"><h1>Opportunity unavailable</h1><p>{error}</p><button className="join-primary" type="button" onClick={event => onNavigate(event, '/join-us')}>Back to Join Us</button></section></main>
    if (!selectedOpportunity) return <main className="join-page join-detail-page"><section className="join-empty"><h1>Loading opportunity…</h1></section></main>
    return <main className="join-page join-detail-page">
      <section className="join-detail-hero" data-join-reveal>
        <button className="join-back" type="button" onClick={event => onNavigate(event, '/join-us')}>← All opportunities</button>
        <img className="join-detail-logo" src="/nexora-logo-header.png?v=1" alt="Nexora"/>
        <span className="join-kicker">{selectedOpportunity.category}</span>
        <h1>{selectedOpportunity.title}</h1>
        <div className="join-meta">
          <span>{selectedOpportunity.department}</span>
          <span>{selectedOpportunity.employmentType || 'Employment type not specified'}</span>
          <span>{selectedOpportunity.workArrangement || 'Arrangement not specified'}</span>
        </div>
      </section>
      <section className="join-detail-grid">
        <article className="join-detail-content" data-join-reveal>
          {selectedOpportunity.fullDescription && <section><h2>About the role</h2><p>{selectedOpportunity.fullDescription}</p></section>}
          {selectedOpportunity.responsibilities && <section><h2>Key responsibilities</h2><p>{selectedOpportunity.responsibilities}</p></section>}
          {selectedOpportunity.eligibility && <section><h2>Eligibility requirements</h2><p>{selectedOpportunity.eligibility}</p></section>}
          {selectedOpportunity.qualifications && <section><h2>Required qualifications</h2><p>{selectedOpportunity.qualifications}</p></section>}
          {selectedOpportunity.selectionProcess && <section><h2>Selection process</h2><p>{selectedOpportunity.selectionProcess}</p></section>}
        </article>
        <aside className="join-detail-aside" data-join-reveal>
          <h2>Role at a glance</h2>
          {selectedOpportunity.requiredSkills && <div><strong>Required skills</strong><p>{selectedOpportunity.requiredSkills}</p></div>}
          {selectedOpportunity.preferredSkills && <div><strong>Preferred skills</strong><p>{selectedOpportunity.preferredSkills}</p></div>}
          {selectedOpportunity.experience && <div><strong>Experience</strong><p>{selectedOpportunity.experience}</p></div>}
          {selectedOpportunity.timeCommitment && <div><strong>Time commitment</strong><p>{selectedOpportunity.timeCommitment}</p></div>}
          {selectedOpportunity.compensation && <div><strong>Compensation</strong><p>{selectedOpportunity.compensation}</p></div>}
          {selectedOpportunity.applicationDeadline && <div><strong>Application deadline</strong><p>{new Date(selectedOpportunity.applicationDeadline).toLocaleDateString()}</p></div>}
          <button className="join-primary join-apply-anchor" type="button" onClick={() => document.getElementById('join-application')?.scrollIntoView({ behavior: 'smooth' })}>Apply to Join Nexora <ArrowRight size={17}/></button>
        </aside>
      </section>
      <section className="join-application" id="join-application" data-join-reveal>
        {applicationSuccess ? <div className="join-success" role="status">
          <span><Check size={28}/></span>
          <h2>Welcome to the First Step of Your Nexora Journey!</h2>
          <p>Your application has been successfully submitted. Thank you for showing interest in becoming part of Nexora. Our team will review your application and get back to you.</p>
          <strong>Application reference: {applicationSuccess}</strong>
        </div> : <>
          <div className="join-section-heading"><span className="join-kicker">Application</span><h2>Apply to Join Nexora</h2></div>
          {applicationError && <p className="join-form-error" role="alert">{applicationError}</p>}
          <form className="join-form" onSubmit={submitApplication}>
            <label>Full name *<input name="applicantName" required maxLength={120} autoComplete="name"/></label>
            <label>Email address *<input name="email" type="email" required maxLength={254} autoComplete="email"/></label>
            <label>Contact number *<input name="phone" type="tel" required minLength={7} maxLength={25} autoComplete="tel"/></label>
            <label>Current education or professional status<input name="education" maxLength={200}/></label>
            <label>College or organization<input name="organization" maxLength={200}/></label>
            <label>Relevant experience<textarea name="experience" rows={4} maxLength={2000}/></label>
            <label>Skills<textarea name="skills" rows={3} maxLength={2000}/></label>
            <label>LinkedIn profile URL *<input name="linkedinUrl" type="url" required placeholder="https://linkedin.com/in/..." maxLength={500}/></label>
            <label>GitHub or portfolio URL (optional)<input name="portfolioUrl" type="url" placeholder="https://" maxLength={500}/></label>
            {selectedOpportunity.customQuestions?.map(question => <label key={question.id}>{question.label}{question.required ? ' *' : ''}<input name={`custom-${question.id}`} required={question.required} maxLength={1000}/></label>)}
            <label className="join-file-field">Resume upload{selectedOpportunity.resumeRequired ? ' (PDF, required) *' : ' (PDF, optional)'}<span><Upload size={18}/><input name="resume" type="file" accept=".pdf,application/pdf" required={selectedOpportunity.resumeRequired}/></span></label>
            <label className="join-full">Why do you want to join Nexora? *<textarea name="introduction" rows={5} required maxLength={5000}/></label>
            <label className="join-consent join-full"><input name="consent" type="checkbox" value="true" required/><span>I consent to Nexora storing and using my information solely for recruitment purposes.</span></label>
            <div className="join-full"><button className="join-primary" type="submit" disabled={applying}>{applying ? 'Submitting…' : 'Submit application'} <ArrowRight size={17}/></button></div>
          </form>
        </>}
      </section>
    </main>
  }

  return <main className="join-page">
    <section className="join-hero">
      <div className="join-orb join-orb-one"/>
      <div className="join-orb join-orb-two"/>
      <div className="join-hero-copy" data-join-reveal>
        <img className="join-hero-logo" src="/nexora-logo-header.png?v=1" alt="Nexora"/>
        <span className="join-kicker">Careers at Nexora</span>
        <h1>Be Part of Something <em>Bigger.</em></h1>
        <p>Every great idea begins with people who believe in it. At Nexora, we're building more than an education platform. We're building an ecosystem driven by innovation, collaboration and ambition. Come build it with us.</p>
        <div className="join-hero-actions">
          <button className="join-primary" type="button" onClick={() => document.getElementById('join-opportunities')?.scrollIntoView({ behavior: 'smooth' })}>Explore Opportunities <ArrowRight size={17}/></button>
          <button className="join-secondary" type="button" onClick={event => onNavigate(event, '/#approach')}>Discover Nexora <ArrowUpRight size={16}/></button>
        </div>
      </div>
      <div className="join-hero-art" data-join-reveal aria-label="Nexora team illustration">
        <div className="join-art-glow"/>
        <svg className="join-network" viewBox="0 0 520 520" aria-hidden="true">
          <path d="M78 344 C135 245 183 364 244 260 S365 178 442 292"/>
          <path d="M92 156 C174 224 236 132 310 200 S394 326 452 178"/>
          <circle cx="78" cy="344" r="7"/>
          <circle cx="244" cy="260" r="7"/>
          <circle cx="442" cy="292" r="7"/>
          <circle cx="92" cy="156" r="7"/>
          <circle cx="310" cy="200" r="7"/>
          <circle cx="452" cy="178" r="7"/>
        </svg>
        <div className="join-team-card join-team-card-main">
          <img src="/nexora-logo-header.png?v=1" alt="" />
          <div><small>THE NEXT TEAM</small><strong>Build what matters.</strong></div>
          <span className="join-team-status"><i/> Open to ideas</span>
        </div>
        <div className="join-team-card join-team-card-small join-team-card-impact">
          <span><Building2 size={18}/></span><div><strong>Real impact</strong><small>Every contribution</small></div>
        </div>
        <div className="join-team-card join-team-card-small join-team-card-grow">
          <span><GraduationCap size={18}/></span><div><strong>Learn & grow</strong><small>Every single week</small></div>
        </div>
        <img className="join-nexi-drawing" src="/nexi-3d.svg" alt="" aria-hidden="true"/>
        <i className="join-particle join-particle-a"/>
        <i className="join-particle join-particle-b"/>
        <i className="join-particle join-particle-c"/>
        <i className="join-particle join-particle-d"/>
      </div>
    </section>

    <section className="join-why">
      <div className="join-section-heading" data-join-reveal><span className="join-kicker">Life at Nexora</span><h2>Why Be a Part of Nexora?</h2><p>More than an opportunity. A chance to learn, contribute and build something meaningful.</p></div>
      <div className="join-benefit-grid">
        {benefits.map(([title, text, Icon], index) => <article key={title} data-join-reveal style={{ '--join-delay': `${index * 70}ms` }}><Icon size={22}/><h3>{title}</h3><p>{text}</p></article>)}
      </div>
    </section>

    <section className="join-categories">
      <div className="join-section-heading" data-join-reveal><span className="join-kicker">Find your path</span><h2>Find Your Place at Nexora.</h2><p>Different skills. Different perspectives. One shared vision.</p></div>
      <div className="join-category-grid">
        {categories.map(({ name, icon: Icon, text }) => <article className={category === name ? 'is-active' : ''} key={name} data-join-reveal>
          <span className="join-category-icon"><Icon size={24}/></span><h3>{name}</h3><p>{text}</p>
          <button type="button" onClick={() => chooseCategory(name)}>Explore Opportunities <ArrowRight size={16}/></button>
        </article>)}
      </div>
    </section>

    <section className="join-opportunities" id="join-opportunities">
      <div className="join-section-heading" data-join-reveal><span className="join-kicker">Open roles</span><h2>Opportunities Await.</h2></div>
      <div className="join-filters" data-join-reveal>
        <label className="join-search"><Search size={17}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search opportunity title"/></label>
        <select value={category} onChange={event => setCategory(event.target.value)} aria-label="Category"><option value="">All categories</option>{categories.map(item => <option key={item.name}>{item.name}</option>)}</select>
        <select value={department} onChange={event => setDepartment(event.target.value)} aria-label="Department"><option value="">All departments</option>{departments.map(item => <option key={item}>{item}</option>)}</select>
        <select value={arrangement} onChange={event => setArrangement(event.target.value)} aria-label="Work arrangement"><option value="">All arrangements</option>{arrangements.map(item => <option key={item}>{item}</option>)}</select>
        <select value={employment} onChange={event => setEmployment(event.target.value)} aria-label="Employment type"><option value="">All employment types</option>{employmentTypes.map(item => <option key={item}>{item}</option>)}</select>
      </div>
      {loading ? <div className="join-loading">Loading opportunities…</div> : error ? <div className="join-empty"><h3>Could not load opportunities</h3><p>{error}</p></div> : filtered.length ? <div className="join-vacancy-grid">
        {filtered.map(opportunity => <article className="join-vacancy-card" key={opportunity.id} data-join-reveal>
          <div className="join-vacancy-top"><span>{opportunity.category}</span>{opportunity.applicationDeadline && <small><Clock3 size={14}/>{new Date(opportunity.applicationDeadline).toLocaleDateString()}</small>}</div>
          <h3>{opportunity.title}</h3><p>{opportunity.shortDescription}</p>
          <div className="join-vacancy-tags"><span>{opportunity.department}</span><span>{opportunity.employmentType}</span><span>{opportunity.workArrangement}</span></div>
          {opportunity.requiredSkills && <p className="join-skills"><strong>Skills:</strong> {opportunity.requiredSkills}</p>}
          <div className="join-vacancy-actions">
            <button type="button" className="join-secondary" onClick={event => onNavigate(event, `/join-us/${opportunity.slug}`)}>View Details</button>
            <button type="button" className="join-primary" onClick={event => onNavigate(event, `/join-us/${opportunity.slug}#join-application`)}>Apply Now <ArrowRight size={15}/></button>
          </div>
        </article>)}
      </div> : <div className="join-empty"><BriefcaseBusiness size={28}/><h3>No Open Opportunities Right Now</h3><p>Great journeys are built by great people. Stay connected with Nexora and be the first to know when new opportunities become available.</p></div>}
    </section>
  </main>
}

export default JoinUsPage
