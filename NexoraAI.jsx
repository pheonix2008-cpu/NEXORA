import { useEffect, useRef, useState } from 'react'
import { apiRequest, apiStreamRequest } from './api'
import FormattedText from './FormattedText'
import {
  ArrowLeft,
  Bookmark,
  BrainCircuit,
  CalendarDays,
  Check,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  Clock3,
  GraduationCap,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from 'lucide-react'

const modes = [
  { id: 'tutor', label: 'Tutor', icon: BrainCircuit, prompt: 'Explain this concept step by step:' },
  { id: 'planner', label: 'Study plan', icon: CalendarDays, prompt: 'Create a realistic personalised study plan for:' },
  { id: 'revision', label: 'Revision', icon: ClipboardCheck, prompt: 'Create active-recall revision notes and questions for:' },
  { id: 'test', label: 'Practice', icon: Target, prompt: 'Generate a small original practice set for:' },
  { id: 'career', label: 'Career', icon: GraduationCap, prompt: 'Give cautious, verified-style career guidance for:' },
  { id: 'motivation', label: 'Motivation', icon: Sparkles, prompt: 'Give supportive, goal-focused encouragement for:' },
]

export default function NexoraAI({ profile, tasks, onBack, initialQuestion = '' }) {
  const [status, setStatus] = useState(null)
  const [conversations, setConversations] = useState([])
  const [conversationId, setConversationId] = useState('')
  const [messages, setMessages] = useState([])
  const [mode, setMode] = useState('tutor')
  const [language, setLanguage] = useState(profile.language || 'English')
  const [message, setMessage] = useState(initialQuestion)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [escalating, setEscalating] = useState(false)
  const [escalationReason, setEscalationReason] = useState('Academic doubt')
  const [escalationConsent, setEscalationConsent] = useState(false)
  const [safetyLocked, setSafetyLocked] = useState(false)
  const [studentAiLocked, setStudentAiLocked] = useState(false)
  const [webSearch, setWebSearch] = useState(true)
  const [sources, setSources] = useState([])
  const [webProvider, setWebProvider] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    let active = true
    Promise.all([
      apiRequest('/api/student/ai/status'),
      apiRequest('/api/student/ai/conversations'),
    ]).then(([nextStatus, history]) => {
      if (!active) return
      setStatus(nextStatus)
      setWebProvider(nextStatus.webSearchProvider || '')
      setConversations(history.conversations)
      setStudentAiLocked(Boolean(nextStatus.aiLocked || history.aiLocked))
    }).catch(loadError => {
      if (active) setError(loadError.message)
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    let active = true
    const refreshLock = async () => {
      try {
        const history = await apiRequest('/api/student/ai/conversations')
        if (!active) return
        setConversations(history.conversations)
        setStudentAiLocked(Boolean(history.aiLocked))
        const current = history.conversations.find(item => item.id === conversationId)
        if (current) setSafetyLocked(Boolean(current.locked))
      } catch (refreshError) {
        if (active && refreshError.status === 401) setError(refreshError.message)
      }
    }
    const interval = window.setInterval(refreshLock, 5000)
    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [conversationId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages, loading])

  function startNewConversation(nextMode = mode) {
    if (studentAiLocked) return
    setConversationId('')
    setMessages([])
    setSafetyLocked(false)
    setSources([])
    setMode(nextMode)
    setError('')
    setNotice('')
  }

  function openConversation(conversation) {
    setConversationId(conversation.id)
    setMessages(conversation.messages)
    setSafetyLocked(Boolean(conversation.locked))
    setMode(conversation.mode || 'tutor')
    setError('')
  }

  async function sendMessage(event) {
    event?.preventDefault()
    const text = message.trim()
    if (!text || loading || safetyLocked || studentAiLocked) return
    setLoading(true)
    setError('')
    setNotice('')
    setMessages(current => [...current, { role: 'user', content: text }])
    setMessage('')
    try {
      const result = await apiStreamRequest('/api/student/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: text, mode, language, webSearch, conversationId: conversationId || undefined }),
        timeoutMs: 7800,
      }, (event, data) => {
        if (event === 'token') {
          setMessages(current => {
            const next = [...current]
            const last = next[next.length - 1]
            if (last?.role === 'assistant') next[next.length - 1] = { ...last, content: last.content + data.token }
            else next.push({ role: 'assistant', content: data.token })
            return next
          })
        }
      })
      setConversationId(result.conversationId)
      setSources(result.sources || [])
      setWebProvider(result.webProvider || webProvider)
      setSafetyLocked(Boolean(result.locked))
      setStudentAiLocked(Boolean(result.studentAiLocked || result.locked))
      if ((result.blocked || result.warningOnly) && result.answer) {
        setMessages(current => [...current, { role: 'assistant', content: result.answer }])
      }
      if (result.warningOnly) setNotice('Safety warning shown. No alert was sent and this chat remains unlocked. Use Human help only if you choose to share the conversation.')
      else if (result.escalated && result.locked) setNotice('An urgent safety alert was sent for human review. All Nexora AI conversations for your account are paused until an authorised administrator reviews the case.')
      else if (result.escalated) setNotice('A safety concern was sent for human review. Your AI access remains available while it is reviewed.')
      else if (result.warningLevel === 1) setNotice('I will respond with extra care. You can also contact a trusted adult or your mentor if you need support.')
      else if (result.blocked) setNotice('This conversation was moderated. Human mentor help is available.')
      if (result.usage) setStatus(current => current ? { ...current, usage: result.usage } : current)
      const history = await apiRequest('/api/student/ai/conversations')
      setConversations(history.conversations)
    } catch (sendError) {
      setError(sendError.message)
      if (sendError.status === 423) {
        setSafetyLocked(true)
        setStudentAiLocked(true)
        try {
          const history = await apiRequest('/api/student/ai/conversations')
          setConversations(history.conversations)
          setStudentAiLocked(Boolean(history.aiLocked))
          const current = history.conversations.find(item => item.id === conversationId)
          if (current) setSafetyLocked(Boolean(current.locked))
        } catch (refreshError) {
          setError(`${sendError.message} ${refreshError.message}`)
        }
      }
    } finally {
      setLoading(false)
    }
  }

  async function toggleBookmark() {
    if (!conversationId || studentAiLocked) return
    const conversation = conversations.find(item => item.id === conversationId)
    const bookmarked = !conversation?.bookmarked
    try {
      await apiRequest(`/api/student/ai/conversations/${conversationId}`, {
        method: 'PATCH',
        body: JSON.stringify({ bookmarked }),
      })
      setConversations(current => current.map(item => item.id === conversationId ? { ...item, bookmarked } : item))
      setNotice(bookmarked ? 'Conversation bookmarked.' : 'Bookmark removed.')
    } catch (bookmarkError) {
      setError(bookmarkError.message)
    }
  }

  async function deleteConversation(id = conversationId) {
    if (!id) return
    if (studentAiLocked) {
      setError('All Nexora AI access is paused for your account while human review is pending.')
      return
    }
    if (conversations.find(item => item.id === id)?.locked) {
      setError('A locked safety conversation cannot be deleted while it is awaiting human review.')
      return
    }
    try {
      await apiRequest(`/api/student/ai/conversations/${id}`, { method: 'DELETE' })
      setConversations(current => current.filter(item => item.id !== id))
      if (id === conversationId) startNewConversation()
    } catch (deleteError) {
      setError(deleteError.message)
    }
  }

  async function sendFeedback(rating) {
    if (!conversationId || studentAiLocked) return
    try {
      await apiRequest('/api/student/ai/feedback', {
        method: 'POST',
        body: JSON.stringify({ rating, conversationId }),
      })
      setNotice(rating === 1 ? 'Thanks for the feedback.' : 'Feedback saved for human review.')
    } catch (feedbackError) {
      setError(feedbackError.message)
    }
  }

  async function escalate(event) {
    event.preventDefault()
    if (studentAiLocked) return
    if (!escalationConsent) {
      setError('Consent is required before sharing this conversation context with a human mentor.')
      return
    }
    setLoading(true)
    setError('')
    try {
      await apiRequest('/api/student/ai/escalate', {
        method: 'POST',
        body: JSON.stringify({
          reason: escalationReason,
          conversationId: conversationId || undefined,
          context: messages.map(item => `${item.role === 'user' ? 'Student' : 'Nexora AI'}: ${item.content}`).join('\n').slice(0, 10000),
          consent: true,
        }),
      })
      setEscalating(false)
      setEscalationConsent(false)
      setNotice('Your request has been sent to Nexora. A human mentor can continue from here.')
    } catch (escalationError) {
      setError(escalationError.message)
    } finally {
      setLoading(false)
    }
  }

  const currentConversation = conversations.find(item => item.id === conversationId)
  const chatLocked = studentAiLocked || safetyLocked || Boolean(currentConversation?.locked)

  return <section className="nexora-ai-page">
    <div className="student-page-heading">
      <div>
        <span className="student-eyebrow">YOUR PERSONAL AI LEARNING COMPANION</span>
        <h1>Nexora AI</h1>
        <p>Ask multiple questions across different topics in one conversation, build a study plan or prepare for a test. Academic answers should be checked against official sources.</p>
      </div>
      <button className="student-secondary-button" type="button" onClick={onBack}><ArrowLeft size={15}/> Back to overview</button>
    </div>

    <div className="nexora-ai-grid">
      <aside className="nexora-ai-sidebar">
        <button className="student-primary-button nexora-ai-new" type="button" onClick={() => startNewConversation('tutor')} disabled={studentAiLocked}><Sparkles size={16}/> New conversation</button>
        <div className="nexora-ai-modes" role="tablist" aria-label="AI tools">
          {modes.map(item => {
            const Icon = item.icon
            return <button key={item.id} type="button" role="tab" aria-selected={mode === item.id} className={mode === item.id ? 'active' : ''} onClick={() => setMode(item.id)} disabled={studentAiLocked}><Icon size={15}/><span>{item.label}</span></button>
          })}
        </div>
        <label className="nexora-ai-language">Language
          <select value={language} onChange={event => setLanguage(event.target.value)} disabled={studentAiLocked}>
            <option>English</option><option>Hindi</option><option>Marathi</option>
          </select>
        </label>
        <div className="nexora-ai-history">
          <h2>Recent conversations</h2>
          {conversations.length ? conversations.map(conversation => <button type="button" key={conversation.id} className={conversationId === conversation.id ? 'active' : ''} onClick={() => openConversation(conversation)}>
            <MessageCircle size={14}/><span><strong>{conversation.title}</strong><small>{conversation.mode}</small></span>{conversation.bookmarked && <Bookmark size={12}/>}
          </button>) : <p>No saved conversations yet.</p>}
        </div>
      </aside>

      <div className="nexora-ai-chat">
        <header className="nexora-ai-chat-header">
          <div><span className="nexora-ai-avatar"><BrainCircuit size={19}/></span><div><strong>Nexora AI</strong><small>{status?.providerConfigured ? `${status.model} · connected` : 'Local guided mode · provider not configured'}</small></div></div>
          {conversationId && !chatLocked && <div className="nexora-ai-actions">
            <button type="button" onClick={toggleBookmark} aria-label={currentConversation?.bookmarked ? 'Remove bookmark' : 'Bookmark conversation'}><Bookmark size={15} fill={currentConversation?.bookmarked ? 'currentColor' : 'none'}/></button>
            <button type="button" onClick={() => deleteConversation()} aria-label="Delete conversation"><Trash2 size={15}/></button>
          </div>}
        </header>

        <div className="nexora-ai-context">
          <span><Target size={13}/> {profile.exam || 'Exam not set'}</span>
          <span><Clock3 size={13}/> {tasks.filter(task => !task.done).length} pending tasks</span>
          <label className="nexora-ai-web-toggle">
            <input type="checkbox" checked={webSearch} onChange={event => setWebSearch(event.target.checked)} disabled={studentAiLocked}/>
            Internet search · {webProvider || 'auto'}
          </label>
          {status && <span><Check size={13}/> {status.usage.dayCount}/{status.usage.dayLimit} today</span>}
        </div>

        {error && <p className="nexora-ai-error" role="alert">{error}</p>}
        {notice && <p className="nexora-ai-notice" role="status">{notice}</p>}
        {chatLocked && <div className="nexora-ai-safety-lock" role="alert">
          <ShieldCheck size={18}/>
          <p><strong>All Nexora AI access for your account is paused for human review.</strong> An urgent request is saved for Nexora admins and your assigned mentor, if you have one. Your previous conversations remain available to read. Nexora is not an emergency service. If you are in immediate danger, contact local emergency services now and tell a trusted adult nearby.</p>
        </div>}

        <div className="nexora-ai-messages" aria-live="polite">
          {!messages.length && <div className="nexora-ai-empty">
            <span><BrainCircuit size={25}/></span>
            <h2>What shall we learn today?</h2>
            <p>Choose a tool above or begin with a specific question.</p>
            <div>
              {modes.map(item => <button type="button" key={item.id} onClick={() => { setMode(item.id); setMessage(item.prompt) }} disabled={studentAiLocked}>{item.prompt.replace(':', '')} <ChevronRight size={14}/></button>)}
            </div>
          </div>}
          {messages.map((item, index) => <article key={index} className={`nexora-ai-message ${item.role}`}>
            {item.role === 'assistant' && <span className="nexora-ai-message-icon"><BrainCircuit size={14}/></span>}
            <div><FormattedText text={item.content}/>{item.role === 'assistant' && index === messages.length - 1 && conversationId && !chatLocked && <div className="nexora-ai-feedback">
              <button type="button" onClick={() => sendFeedback(1)} aria-label="Helpful response"><ThumbsUp size={14}/></button>
              <button type="button" onClick={() => sendFeedback(-1)} aria-label="Incorrect response"><ThumbsDown size={14}/></button>
              <button type="button" onClick={() => setEscalating(true)}><CircleHelp size={14}/> Human help</button>
            </div>}</div>
          </article>)}
          {loading && <article className="nexora-ai-message assistant"><span className="nexora-ai-message-icon"><BrainCircuit size={14}/></span><div className="nexora-ai-thinking"><i/><i/><i/></div></article>}
          {sources.length > 0 && <aside className="nexora-ai-sources" aria-label="Web sources">
            <strong>Sources checked</strong>
            {sources.map((source, index) => <a key={`${source.url}-${index}`} href={source.url} target="_blank" rel="noreferrer">
              <span>{index + 1}</span><span><b>{source.title || 'Web source'}</b><small>{source.url}</small></span>
            </a>)}
          </aside>}
          <div ref={bottomRef}/>
        </div>

        {chatLocked ? <div className="nexora-ai-locked-composer">This chat is locked until a mentor or admin reviews it and unlocks it.</div> : escalating ? <form className="nexora-ai-escalation" onSubmit={escalate}>
          <div><strong>Request human mentor help</strong><button type="button" onClick={() => setEscalating(false)}>Cancel</button></div>
          <label>Reason<select value={escalationReason} onChange={event => setEscalationReason(event.target.value)}><option>Academic doubt</option><option>Incorrect answer</option><option>Sensitive conversation</option><option>Safety support</option></select></label>
          <label className="nexora-ai-consent"><input type="checkbox" checked={escalationConsent} onChange={event => setEscalationConsent(event.target.checked)}/> I consent to share this conversation context with authorised Nexora staff and my assigned mentor, if one is assigned.</label>
          <button className="student-primary-button" type="submit" disabled={loading}><ShieldCheck size={15}/> Send escalation</button>
        </form> : <form className="nexora-ai-composer" onSubmit={sendMessage}>
          <textarea value={message} onChange={event => setMessage(event.target.value)} rows={2} maxLength={5000} placeholder={modes.find(item => item.id === mode)?.prompt || 'Ask a question…'} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage() } }}/>
          <button type="submit" disabled={loading || !message.trim()} aria-label="Send message"><Send size={17}/></button>
        </form>}
      </div>
    </div>
  </section>
}
