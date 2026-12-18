import { useCallback, useEffect, useState } from 'react'
import { Activity, CalendarDays, CheckCircle2, ChevronDown, ClipboardList, GraduationCap, LogOut, ShieldCheck, Target, Users, X } from 'lucide-react'
import { apiRequest } from './api'
import FormattedText from './FormattedText'
import NexoraMascot from './NexoraMascot'

const sessionStatuses = {
  requested: 'Requested',
  accepted: 'Accepted',
  declined: 'Declined',
  completed: 'Completed',
}

function MentorStudentCard({ student }) {
  const completedPercent = student.taskSummary?.total
    ? Math.round((student.taskSummary.completed / student.taskSummary.total) * 100)
    : 0

  return <details className="mentor-student-card mentor-student-details">
    <summary>
      <span className="mentor-student-avatar"><Users size={18}/></span>
      <span className="mentor-student-summary">
        <strong>{student.name || 'Student'}</strong>
        <span>{student.email}</span>
        <small>{[student.classLevel, student.exam, student.city].filter(Boolean).join(' · ') || 'Student details not provided'}</small>
      </span>
      <ChevronDown className="mentor-student-chevron" size={18}/>
    </summary>
    <div className="mentor-student-insights">
      <div className="mentor-student-stat-grid">
        <span><ClipboardList size={16}/><strong>{student.taskSummary?.pending || 0}</strong><small>Tasks pending</small></span>
        <span><CheckCircle2 size={16}/><strong>{student.taskSummary?.completed || 0}</strong><small>Completed</small></span>
        <span><Target size={16}/><strong>{completedPercent}%</strong><small>Task progress</small></span>
      </div>
      <div className="mentor-student-progress"><span style={{ width: `${completedPercent}%` }}/></div>
      <div className="mentor-student-info">
        <span><small>School</small>{student.school || 'Not provided'}</span>
        <span><small>Board</small>{student.board || 'Not provided'}</span>
        <span><small>Target</small>{student.targetScore || 'Not provided'}</span>
        <span><small>Language</small>{student.language || 'Not provided'}</span>
      </div>
      <div className="mentor-student-log">
        <h4><Activity size={15}/> Recent activity</h4>
        {student.activity?.length ? <ul>{student.activity.slice(0, 6).map(item =>
          <li key={item.id}><span>{item.module.replace(/_/g, ' ')}</span><strong>{item.title}</strong><time>{new Date(item.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</time></li>,
        )}</ul> : <p>No module activity recorded yet.</p>}
      </div>
      <div className="mentor-student-log">
        <h4><ClipboardList size={15}/> Upcoming tasks</h4>
        {student.recentTasks?.length ? <ul>{student.recentTasks.map(task =>
          <li key={task.id} className={task.done ? 'is-complete' : ''}><span>{task.subject}</span><strong>{task.title}</strong><time>{task.done ? 'Completed' : task.dueDate ? new Date(`${task.dueDate}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'No deadline'}</time></li>,
        )}</ul> : <p>No study tasks added yet.</p>}
      </div>
    </div>
  </details>
}

function MentorSessionCard({ record, onUpdate }) {
  const [response, setResponse] = useState(record.data.response || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const status = record.data.status || 'requested'
  const isPending = status === 'requested'
  const isAccepted = status === 'accepted'

  useEffect(() => {
    setResponse(record.data.response || '')
  }, [record.updatedAt, record.data.response])

  async function updateStatus(nextStatus) {
    setSaving(true)
    setError('')
    try {
      await onUpdate(record.id, { status: nextStatus, response })
    } catch (updateError) {
      setError(updateError.message)
    } finally {
      setSaving(false)
    }

  }

  return <article className="mentor-session-card">
    <div className="mentor-session-heading">
      <div>
        <h4>{record.student.name || 'Student'}</h4>
        <span>{record.student.email}</span>
      </div>
      <span className="mentor-session-status">{sessionStatuses[status] || 'Pending'}</span>
    </div>
    <div className="mentor-session-details">
      <span><CalendarDays size={14}/>{record.data.date || 'Date not specified'}</span>
      <p>{record.data.topic || 'No topic provided'}</p>
    </div>
    <label className="mentor-response-label">Response to student
      <textarea value={response} onChange={event => setResponse(event.target.value)} maxLength={1000} rows={3} disabled={!isPending && !isAccepted}/>
    </label>
    {error && <p className="admin-delete-error" role="alert">{error}</p>}
    {(isPending || isAccepted) && <div className="mentor-session-actions">
      {isPending && <>
        <button className="admin-login-button" type="button" onClick={() => updateStatus('accepted')} disabled={saving}>{saving ? 'Saving…' : 'Accept request'}</button>
        <button className="admin-delete-lead" type="button" onClick={() => updateStatus('declined')} disabled={saving}>Decline</button>
      </>}
      {isAccepted && <button className="admin-login-button" type="button" onClick={() => updateStatus('completed')} disabled={saving}>{saving ? 'Saving…' : 'Mark completed'}</button>}
    </div>}
  </article>
}

function MentorDashboard({ open, onClose }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authenticated, setAuthenticated] = useState(false)
  const [dashboard, setDashboard] = useState(null)
  const [loginError, setLoginError] = useState('')
  const [dashboardError, setDashboardError] = useState('')
  const [loading, setLoading] = useState(false)
  const [escalationActionId, setEscalationActionId] = useState('')

  const refreshDashboard = useCallback(async () => {
    setLoading(true)
    setDashboardError('')
    try {
      setDashboard(await apiRequest('/api/mentor/dashboard'))
    } catch (error) {
      if (error.status === 401) {
        setAuthenticated(false)
        setDashboard(null)
        setLoginError('Your mentor session expired. Please sign in again.')
      } else {
        setDashboardError(error.message)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!open || !authenticated) return
    refreshDashboard()
    const interval = window.setInterval(refreshDashboard, 15000)
    return () => window.clearInterval(interval)
  }, [open, authenticated, refreshDashboard])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function handleEscape(event) {
      if (event.key === 'Escape') closeDashboard()
    }
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open, authenticated])

  async function closeDashboard() {
    if (authenticated) {
      try {
        await apiRequest('/api/mentor/logout', { method: 'POST' })
      } catch (error) {
        if (error.status !== 401) {
          setLoginError(`Sign-out failed: ${error.message}`)
          return
        }
      }
    }
    setAuthenticated(false)
    setDashboard(null)
    setEmail('')
    setPassword('')
    setLoginError('')
    setDashboardError('')
    onClose()
  }

  async function login(event) {
    event.preventDefault()
    setLoginError('')
    setLoading(true)
    try {
      await apiRequest('/api/mentor/session', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password: password.trim() }),
      })
      setAuthenticated(true)
      setPassword('')
    } catch (error) {
      setLoginError(error.message)
    } finally {
      setLoading(false)
    }
  }

  async function updateSession(id, data) {
    await apiRequest(`/api/mentor/sessions/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
    await refreshDashboard()
  }

  async function updateEscalation(id, status) {
    setEscalationActionId(id)
    setDashboardError('')
    try {
      await apiRequest(`/api/mentor/ai-escalations/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          response: 'A human mentor is reviewing this support request.',
        }),
      })
      await refreshDashboard()
    } catch (error) {
      setDashboardError(error.message)
    } finally {
      setEscalationActionId('')
    }
  }

  if (!open) return null

  const students = dashboard?.students || []
  const sessions = dashboard?.sessions || []
  const pendingCount = sessions.filter(record => record.data.status === 'requested').length

  return <div className="admin-overlay" onMouseDown={event => event.target === event.currentTarget && closeDashboard()}>
    <section className="admin-dialog mentor-dialog" role="dialog" aria-modal="true" aria-labelledby="mentor-title">
      <header className="admin-topbar">
        <div className="admin-heading">
          <img className="portal-brand-logo" src="/nexora-logo.png?v=3" alt="Nexora"/>
          <div><h2 id="mentor-title">Mentor dashboard</h2></div>
        </div>
        <button className="admin-icon-button" type="button" onClick={closeDashboard} aria-label="Close mentor dashboard"><X size={20}/></button>
      </header>

      {authenticated ? <div className="admin-dashboard mentor-dashboard">
        <div className="admin-dashboard-header">
          <div><h3>Welcome, {dashboard?.mentor?.name || 'Mentor'}</h3><p>{dashboard?.mentor?.email || email}</p></div>
          <div className="admin-dashboard-actions">
            <button className="admin-clear" type="button" onClick={refreshDashboard} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh'}</button>
            <button className="admin-logout" type="button" onClick={closeDashboard}><LogOut size={15}/> Sign out</button>
          </div>
        </div>
        <div className="admin-stats mentor-stats">
          <article className="admin-stat"><span>Assigned students</span><strong data-motion-counter>{students.length}</strong></article>
          <article className="admin-stat"><span>Session requests</span><strong data-motion-counter>{sessions.length}</strong></article>
          <article className="admin-stat"><span>Awaiting response</span><strong data-motion-counter>{pendingCount}</strong></article>
        </div>
        {dashboardError && <p className="admin-delete-error" role="alert">{dashboardError}</p>}
        <section className="mentor-dashboard-section">
          <div className="mentor-dashboard-section-heading"><h3>Assigned students</h3><span>{students.length}</span></div>
          {loading && !dashboard ? <div className="motion-skeleton-list" role="status" aria-label="Loading assigned students"><span className="motion-skeleton"/><span className="motion-skeleton"/></div> : students.length ? <div className="mentor-student-list">{students.map(student => <MentorStudentCard key={student.email} student={student}/>)}</div> : <div className="admin-empty"><Users size={22}/><strong>No assigned students</strong><span>Students assigned to you by an admin will appear here.</span></div>}
        </section>
        <section className="mentor-dashboard-section">
          <div className="mentor-dashboard-section-heading"><h3>Mentorship requests</h3><span>{sessions.length}</span></div>
          {loading && !dashboard ? <div className="motion-skeleton-list" role="status" aria-label="Loading mentorship requests"><span className="motion-skeleton"/><span className="motion-skeleton"/></div> : sessions.length ? <div className="mentor-session-list">{sessions.map(record => <MentorSessionCard key={record.id} record={record} onUpdate={updateSession}/>)}</div> : <div className="admin-empty"><CalendarDays size={22}/><strong>No session requests</strong><span>Requests from your assigned students will appear here.</span></div>}
        </section>
        <section className="mentor-dashboard-section" id="mentor-ai-escalations">
          <div className="mentor-dashboard-section-heading"><h3>Nexora AI escalations</h3><span>{dashboard?.escalations?.length || 0}</span></div>
          {loading && !dashboard ? <div className="motion-skeleton-list" role="status" aria-label="Loading safety alerts"><span className="motion-skeleton"/></div> : dashboard?.escalations?.length ? <div className="mentor-session-list">{dashboard.escalations.map(escalation => <article className="mentor-session-card" key={escalation.id}>
            <div className="mentor-session-heading"><div><h4>{escalation.reason}</h4><span>{escalation.email}</span></div><span className="mentor-session-status">{escalation.studentAiLocked ? 'All student AI locked' : escalation.status}</span></div>
            {escalation.safetyFlag && <p className="mentor-safety-alert">Automatic safety alert. All Nexora AI conversations for this student are paused. Relevant conversation context was shared for human review without asking the student for consent.</p>}
            <div className="mentor-session-details"><FormattedText text={escalation.context?.context || 'No conversation excerpt was shared.'}/></div>
            {escalation.status !== 'resolved' && <div className="mentor-session-actions">
              {escalation.status === 'open' && <button className="admin-login-button" type="button" onClick={() => updateEscalation(escalation.id, 'assigned')} disabled={escalationActionId === escalation.id}>Accept escalation</button>}
              <button className="admin-logout" type="button" onClick={() => updateEscalation(escalation.id, 'resolved')} disabled={escalationActionId === escalation.id}>Mark resolved</button>
            </div>}
          </article>          )}</div> : <div className="admin-empty"><ShieldCheck size={22}/><strong>No AI escalations</strong><span>Safety alerts and assigned student support requests appear here.</span></div>}
        </section>
      </div> : <form className="admin-login mentor-login" onSubmit={login}>
        <span className="admin-login-icon"><ShieldCheck size={24}/></span>
        <h3>Mentor sign in</h3>
        <p>Use your mentor contact email and the shared mentor password.</p>
        <label htmlFor="mentor-email">Mentor contact email</label>
        <input id="mentor-email" type="email" autoComplete="username" value={email} onChange={event => { setEmail(event.target.value); setLoginError('') }} placeholder="mentor@example.com" required/>
        <label htmlFor="mentor-password">Mentor password</label>
        <input id="mentor-password" type="password" inputMode="numeric" pattern="[0-9]{4}" minLength={4} maxLength={4} autoComplete="current-password" value={password} onChange={event => { setPassword(event.target.value.replace(/\D/g, '').slice(0, 4)); setLoginError('') }} placeholder="Enter 4-digit password" required/>
        {loginError && <span className="admin-login-error" role="alert">{loginError}</span>}
        <button className="admin-login-button" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Open mentor dashboard'}</button>
        <small>Only students assigned to your mentor profile are shown here.</small>
      </form>}
      <NexoraMascot context={authenticated ? 'mentor' : 'mentor-entry'} onAction={() => {
        if (authenticated) document.getElementById('mentor-ai-escalations')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        else closeDashboard()
      }}/>
    </section>
  </div>
}

export default MentorDashboard
