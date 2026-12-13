import { useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, Check, Sparkles, X } from 'lucide-react'

const guidance = {
  home: {
    title: 'What would you like help with?',
    message: 'Answer this one question. Then Nexi can collect a few details so the Nexora team can follow up.',
    topics: [
      { label: 'NEET / medical', prompt: 'I’m interested in NEET and a medical career.', exam: 'NEET' },
      { label: 'MHT-CET / JEE', prompt: 'I’m preparing for MHT-CET or JEE.', exam: 'Not sure yet' },
      { label: 'Study planning', prompt: 'I need help making a realistic study plan.', exam: 'Not sure yet' },
    ],
  },
  student: {
    title: 'Let’s untangle it together',
    message: 'Choose what you need help with, then tell me what is getting in the way.',
    action: 'Open AI study assistant',
    topics: [
      { label: 'Understand a concept', prompt: 'Explain a concept I am stuck on step by step.', reply: 'We’ll work from the first unclear step and build up with an example.' },
      { label: 'Plan my study time', prompt: 'Help me make a realistic study plan for my available time.', reply: 'We’ll make the plan fit your actual schedule, priorities, and energy—not an ideal day.' },
      { label: 'Prepare for NEET', prompt: 'Help me plan my NEET preparation across Biology, Chemistry, and Physics.', reply: 'Start with the current official syllabus, then identify one topic in Biology, Chemistry, or Physics to prioritise this week.' },
      { label: 'Improve my practice', prompt: 'Help me understand why I am losing marks in practice.', reply: 'A few recent questions can reveal whether the gap is concepts, speed, or reading the question.' },
    ],
  },
  'student-entry': {
    title: 'Your learning companion',
    message: 'Sign in to get help with study doubts, realistic plans, revision, and practice.',
    action: 'Back to Nexora',
  },
  admin: {
    title: 'What would you like to understand?',
    message: 'Choose an area to focus your review. Nexi can take you to the student records view.',
    action: 'Review student records',
    topics: [
      { label: 'Learning progress', prompt: 'Review learning progress', reply: 'Compare completed practice and scores to spot a topic that may need extra attention.' },
      { label: 'Unanswered doubts', prompt: 'Review unanswered doubts', reply: 'Look for pending questions or missing responses, then assign a clear next action.' },
      { label: 'Student activity', prompt: 'Review recent student activity', reply: 'Recent activity can help distinguish a temporary pause from a pattern that needs follow-up.' },
    ],
  },
  'admin-entry': {
    title: 'Welcome to Nexora',
    message: 'Sign in to manage student activity and programme content.',
    action: 'Back to Nexora',
  },
  mentor: {
    title: 'How can we support this student?',
    message: 'Pick a support area to get a useful review prompt, then open the related requests.',
    action: 'View AI support requests',
    topics: [
      { label: 'A difficult concept', prompt: 'Review a student’s difficult concept', reply: 'Check the exact topic and what they have already tried before recommending another resource.' },
      { label: 'Study planning', prompt: 'Review a student’s study plan', reply: 'A small plan that fits the student’s current schedule is more useful than adding more tasks.' },
      { label: 'An unanswered request', prompt: 'Review a student’s unanswered support request', reply: 'Start by acknowledging the student’s question and agreeing on one clear follow-up step.' },
    ],
  },
  'mentor-entry': {
    title: 'Welcome to mentor support',
    message: 'Sign in to review assigned students, mentorship requests, and AI support escalations.',
    action: 'Back to Nexora',
  },
}

function initialLead() {
  return { name: '', email: '', phone: '', classLevel: 'Class 11', exam: 'Not sure yet', city: '', goal: '', consent: false }
}

export default function NexoraMascot({ context = 'home', onAction, onEnquiry, saving = false }) {
  const [open, setOpen] = useState(false)
  const [selectedTopic, setSelectedTopic] = useState(null)
  const [question, setQuestion] = useState('')
  const [homeIntent, setHomeIntent] = useState(null)
  const [stage, setStage] = useState('question')
  const [lead, setLead] = useState(initialLead)
  const [enquiryError, setEnquiryError] = useState('')
  const content = guidance[context] || guidance.home

  function closePanel() {
    setOpen(false)
    setSelectedTopic(null)
    setQuestion('')
    setHomeIntent(null)
    setStage('question')
    setLead(initialLead())
    setEnquiryError('')
  }

  function continueToEnquiry(event) {
    event.preventDefault()
    const goal = question.trim()
    if (!goal) return
    setLead(current => ({
      ...current,
      goal,
      exam: homeIntent?.exam || (/\bneet\b/i.test(goal) ? 'NEET' : current.exam),
    }))
    setEnquiryError('')
    setStage('enquiry')
  }

  async function submitEnquiry(event) {
    event.preventDefault()
    setEnquiryError('')
    if (!onEnquiry) {
      setEnquiryError('Enquiries are temporarily unavailable. Please use the website enquiry form.')
      return
    }

    try {
      await onEnquiry({
        ...lead,
        name: lead.name.trim(),
        email: lead.email.trim(),
        phone: lead.phone.trim(),
        city: lead.city.trim(),
        goal: lead.goal.trim(),
        consent: true,
        createdAt: new Date().toISOString(),
      })
      setStage('success')
    } catch (error) {
      setEnquiryError(error.message)
    }
  }

  function takeAction(event) {
    event?.preventDefault()
    const prompt = [selectedTopic?.prompt, question.trim()].filter(Boolean).join(' ')
    setOpen(false)
    setSelectedTopic(null)
    setQuestion('')
    onAction?.(prompt)
  }

  return createPortal(<div className={`nexora-mascot ${open ? 'is-open' : ''}`}>
    {open && <section className="nexora-mascot-card" id="nexora-mascot-help" aria-label="Nexi guided help">
      <header className="nexora-mascot-card-header">
        <span className="nexora-mascot-card-avatar" aria-hidden="true"><Sparkles size={16}/></span>
        <span><strong>Nexi</strong><small>Your Nexora guide <i/> Here to help</small></span>
        <button className="nexora-mascot-close" type="button" onClick={closePanel} aria-label="Close Nexi help"><X size={15}/></button>
      </header>
      <div className="nexora-mascot-card-content" aria-live="polite">
        {context === 'home' ? stage === 'question' ? <>
          <span className="nexora-mascot-kicker">ONE QUESTION TO GET STARTED</span>
          <h2>{content.title}</h2>
          <p className="nexora-mascot-intro">{content.message}</p>
          <div className="nexora-mascot-topics">
            {content.topics.map(topic => <button key={topic.label} type="button" aria-pressed={homeIntent?.label === topic.label} className={homeIntent?.label === topic.label ? 'selected' : ''} onClick={() => {
              setHomeIntent(topic)
              setQuestion(topic.prompt)
            }}>{topic.label}<ArrowRight size={14}/></button>)}
          </div>
          <form onSubmit={continueToEnquiry}>
            <label htmlFor="nexora-mascot-question">What are you looking for help with?</label>
            <textarea id="nexora-mascot-question" value={question} onChange={event => {
              setQuestion(event.target.value)
              if (homeIntent && event.target.value !== homeIntent.prompt) setHomeIntent(null)
            }} rows={2} maxLength={500} placeholder="Tell Nexi in one sentence…" required/>
            <button className="nexora-mascot-action" type="submit">Continue to your details<ArrowRight size={15}/></button>
          </form>
        </> : stage === 'enquiry' ? <>
          <span className="nexora-mascot-kicker">STEP 2 · YOUR DETAILS</span>
          <h2>Let’s get your guidance started</h2>
          <p className="nexora-mascot-intro">Thanks for sharing. Leave your contact details and the Nexora team can follow up.</p>
          <div className="nexora-mascot-goal"><strong>Your question</strong><span>{lead.goal}</span><button type="button" onClick={() => {
            setQuestion(lead.goal)
            setStage('question')
          }}>Edit</button></div>
          <form className="nexora-mascot-lead-form" onSubmit={submitEnquiry}>
            <label htmlFor="nexora-lead-name">Full name</label>
            <input id="nexora-lead-name" autoComplete="name" value={lead.name} onChange={event => setLead(current => ({ ...current, name: event.target.value }))} maxLength={150} required/>
            <label htmlFor="nexora-lead-email">Email address</label>
            <input id="nexora-lead-email" type="email" autoComplete="email" value={lead.email} onChange={event => setLead(current => ({ ...current, email: event.target.value }))} required/>
            <label htmlFor="nexora-lead-phone">Mobile number</label>
            <input id="nexora-lead-phone" type="tel" inputMode="numeric" autoComplete="tel-national" value={lead.phone} onChange={event => setLead(current => ({ ...current, phone: event.target.value.replace(/\D/g, '').slice(0, 10) }))} maxLength={10} pattern="[6-9][0-9]{9}" title="Enter a 10-digit Indian mobile number starting with 6-9" placeholder="10-digit Indian mobile number" required/>
            <div className="nexora-mascot-field-row">
              <label htmlFor="nexora-lead-class">Current class
                <select id="nexora-lead-class" value={lead.classLevel} onChange={event => setLead(current => ({ ...current, classLevel: event.target.value }))}>
                  <option>Class 11</option><option>Class 12</option><option>12th passed</option>
                </select>
              </label>
              <label htmlFor="nexora-lead-exam">Primary focus
                <select id="nexora-lead-exam" value={lead.exam} onChange={event => setLead(current => ({ ...current, exam: event.target.value }))}>
                  <option>NEET</option><option>MHT-CET</option><option>JEE</option><option>Boards</option><option>Not sure yet</option>
                </select>
              </label>
            </div>
            <label htmlFor="nexora-lead-city">City / district <span>(optional)</span></label>
            <input id="nexora-lead-city" autoComplete="address-level2" value={lead.city} onChange={event => setLead(current => ({ ...current, city: event.target.value }))} maxLength={150}/>
            <label className="nexora-mascot-consent">
              <input type="checkbox" checked={lead.consent} onChange={event => setLead(current => ({ ...current, consent: event.target.checked }))} required/>
              <span>I consent to share these details with Nexora and be contacted about guidance. WhatsApp will open with a draft for me to review.</span>
            </label>
            {enquiryError && <p className="nexora-mascot-error" role="alert">{enquiryError}</p>}
            <button className="nexora-mascot-action" type="submit" disabled={saving}>{saving ? 'Saving your enquiry…' : 'Send enquiry'}<ArrowRight size={15}/></button>
          </form>
        </> : <>
          <span className="nexora-mascot-kicker">YOU’RE ALL SET</span>
          <h2>Thanks, {lead.name.split(' ')[0]}.</h2>
          <p className="nexora-mascot-intro">Your enquiry has been saved. A WhatsApp draft is ready for you to review before sending.</p>
          <button className="nexora-mascot-action" type="button" onClick={closePanel}>Done<Check size={15}/></button>
        </> : !selectedTopic ? <>
          <span className="nexora-mascot-kicker">LET’S FIND THE REAL BLOCKER</span>
          <h2>{content.title}</h2>
          <p className="nexora-mascot-intro">{content.message}</p>
          {content.topics && <div className="nexora-mascot-topics">
            {content.topics.map(topic => <button key={topic.label} type="button" onClick={() => setSelectedTopic(topic)}>{topic.label}<ArrowRight size={14}/></button>)}
          </div>}
          {!content.topics && <>
            <p className="nexora-mascot-entry-note"><Check size={14}/> A safe, supportive place to start—no perfect question needed.</p>
            <button className="nexora-mascot-action" type="button" onClick={takeAction}>{content.action}<ArrowRight size={15}/></button>
          </>}
        </> : <>
          <span className="nexora-mascot-kicker">A GOOD FIRST STEP</span>
          <h2>{selectedTopic.label}</h2>
          <div className="nexora-mascot-chat">
            <p className="nexora-mascot-chat-user">{selectedTopic.label}</p>
            <p className="nexora-mascot-chat-guide">{selectedTopic.reply}</p>
          </div>
          <form onSubmit={takeAction}>
            <label htmlFor="nexora-mascot-question">Add a detail <span>(optional)</span></label>
            <textarea id="nexora-mascot-question" value={question} onChange={event => setQuestion(event.target.value)} rows={2} maxLength={500} placeholder="What have you tried so far?"/>
            <div className="nexora-mascot-form-actions">
              <button className="nexora-mascot-back" type="button" onClick={() => { setSelectedTopic(null); setQuestion('') }}>Choose another</button>
              <button className="nexora-mascot-action" type="submit">{content.action}<ArrowRight size={15}/></button>
            </div>
          </form>
        </>}
      </div>
      <footer className="nexora-mascot-card-footer"><span>{context === 'home' ? stage === 'question' ? 'First: tell us what you need.' : stage === 'enquiry' ? 'Your details are only shared with your consent.' : 'Thoughtful guidance. One step at a time.' : 'Thoughtful guidance. One step at a time.'}</span><span className="nexora-mascot-progress"><i className={context === 'home' && stage !== 'question' ? 'complete' : 'active'}/><i className={context === 'home' && stage !== 'question' ? 'active' : ''}/></span></footer>
    </section>}
    <button className="nexora-mascot-trigger" type="button" aria-expanded={open} aria-controls="nexora-mascot-help" aria-label={open ? 'Close Nexi, your Nexora guide' : 'Open Nexi, your Nexora guide'} onClick={() => open ? closePanel() : setOpen(true)}>
      <span className="nexora-mascot-stage" aria-hidden="true">
        <span className="nexora-mascot-aura"/>
        <span className="nexora-mascot-orbit"/>
        <span className="nexora-mascot-spark spark-one">✦</span>
        <span className="nexora-mascot-spark spark-two">✧</span>
        <span className="nexora-mascot-character">
          <span className="nexora-mascot-backpack"/>
          <span className="nexora-mascot-leg left"/>
          <span className="nexora-mascot-leg right"/>
          <span className="nexora-mascot-boot left"/>
          <span className="nexora-mascot-boot right"/>
          <span className="nexora-mascot-arm left"><i/></span>
          <span className="nexora-mascot-arm right"><i/></span>
          <span className="nexora-mascot-torso"><i>N</i><b/></span>
          <span className="nexora-mascot-neck"/>
          <span className="nexora-mascot-head">
            <span className="nexora-mascot-antenna"><i/></span>
            <span className="nexora-mascot-ear left"/>
            <span className="nexora-mascot-ear right"/>
            <span className="nexora-mascot-visor">
              <span className="nexora-mascot-eye left"/>
              <span className="nexora-mascot-eye right"/>
              <span className="nexora-mascot-smile"/>
            </span>
            <span className="nexora-mascot-blush left"/>
            <span className="nexora-mascot-blush right"/>
          </span>
        </span>
        <span className="nexora-mascot-ground"/>
      </span>
      <span className="nexora-mascot-label">{open ? 'Close Nexi' : 'Ask Nexi'}</span>
    </button>
  </div>, document.body)
}
