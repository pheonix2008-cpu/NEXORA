import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, BrainCircuit, Check, FilePenLine, GraduationCap, LogOut, Pencil, ShieldCheck, Trash2, UserPlus, Users, X } from 'lucide-react'
import { apiRequest } from './api'
import FormattedText from './FormattedText'
import NexoraMascot from './NexoraMascot'
import JoinUsManagement from './JoinUsManagement'

const studentProfileFields = [
  ['Mobile number', 'mobile'],
  ['WhatsApp number', 'whatsapp'],
  ['Date of birth', 'dateOfBirth'],
  ['Gender', 'gender'],
  ['State', 'state'],
  ['City', 'city'],
  ['School / junior college', 'school'],
  ['Current class', 'classLevel'],
  ['Board', 'board'],
  ['Preferred language', 'language'],
  ['Target examination', 'exam'],
  ['Target score / percentile', 'targetScore'],
]

const adminContentModules = [
  ['announcements', 'Announcements'],
  ['career', 'Career guidance'],
  ['challenges', 'Challenges'],
  ['faqs', 'Help articles'],
  ['guidelines', 'Community and safety guidelines'],
  ['resources', 'Learning resources'],
  ['support', 'Support information'],
  ['tests', 'Mock tests'],
]

function ReadableRecordValue({ value }) {
  if (Array.isArray(value)) return <ul>{value.map((item, index) => <li key={index}><ReadableRecordValue value={item}/></li>)}</ul>
  if (value && typeof value === 'object') {
    return <dl>{Object.entries(value).map(([key, item]) => <div key={key}><dt>{key.replace(/([A-Z])/g, ' $1')}</dt><dd><ReadableRecordValue value={item}/></dd></div>)}</dl>
  }
  return <FormattedText text={String(value ?? '')}/>
}

function AdminStudentRecord({ record, onSave, onDelete }) {
  const [draft, setDraft] = useState(JSON.stringify(record.data, null, 2))
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    setDraft(JSON.stringify(record.data, null, 2))
  }, [record.updatedAt, record.data])

  async function submit(event) {
    event.preventDefault()
    try {
      const data = JSON.parse(draft)
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Record data must be a JSON object.')
      if (await onSave(record.id, data)) {
        setError('')
        setEditing(false)
      }
    } catch (saveError) {
      setError(saveError.message)
    }
  }

  const readableEntries = Object.entries(record.data).filter(([key, value]) =>
    !['attachmentId', 'attachmentName'].includes(key) && value !== '' && value !== null && value !== undefined,
  )

  return <details className="admin-module-record">
    <summary>{record.module}: {record.data.title || record.data.question || record.data.subject || record.data.category || 'Student activity'}</summary>
    {record.data.attachmentId && <a href={`/api/admin/uploads/${encodeURIComponent(record.data.attachmentId)}`}>Download attached file: {record.data.attachmentName || 'student upload'}</a>}
    {editing ? <form onSubmit={submit}>
      <label className="admin-record-json-label" htmlFor={`record-json-${record.id}`}>Advanced record editor</label>
      <textarea id={`record-json-${record.id}`} aria-label={`Edit ${record.module} record`} value={draft} onChange={event => setDraft(event.target.value)} rows={6} spellCheck="false"/>
      {error && <p className="admin-delete-error" role="alert">{error}</p>}
      <div className="admin-content-item-actions">
        <button className="admin-logout" type="submit">Save changes</button>
        <button className="admin-clear" type="button" onClick={() => { setDraft(JSON.stringify(record.data, null, 2)); setEditing(false); setError('') }}>Cancel</button>
        <button className="admin-delete-lead" type="button" onClick={() => onDelete(record.id)}>Delete record</button>
      </div>
    </form> : <div className="admin-record-readable">
      {readableEntries.map(([key, value]) => <div key={key}>
        <strong>{key.replace(/([A-Z])/g, ' $1').replace(/^./, letter => letter.toUpperCase())}</strong>
        <ReadableRecordValue value={value}/>
      </div>)}
      <div className="admin-content-item-actions">
        <button className="admin-logout" type="button" onClick={() => setEditing(true)}><Pencil size={14}/> Edit details</button>
        <button className="admin-delete-lead" type="button" onClick={() => onDelete(record.id)}>Delete record</button>
      </div>
    </div>}
  </details>
}

function AdminMentorAssignment({ student, mentors, mentorsLoading, mentorsError, onSave }) {
  const assignedMentorId = student.mentorAssignment?.mentorId || ''
  const [mentorId, setMentorId] = useState(assignedMentorId)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setMentorId(assignedMentorId)
    setError('')
  }, [assignedMentorId])

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await onSave(student.profile.email, mentorId || null)
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  return <form className="admin-mentor-assignment" onSubmit={submit}>
    <label>Assigned mentor
      <select value={mentorId} onChange={event => setMentorId(event.target.value)} disabled={mentorsLoading || saving}>
        <option value="">Unassigned</option>
        {student.mentorAssignment && !mentors.some(mentor => mentor.id === assignedMentorId) &&
          <option value={assignedMentorId}>{student.mentorAssignment.mentorName} (unavailable)</option>}
        {mentors.map(mentor => <option value={mentor.id} key={mentor.id}>{mentor.data.title}</option>)}
      </select>
    </label>
    <button className="admin-logout" type="submit" disabled={saving || mentorId === assignedMentorId}>
      {saving ? 'Saving…' : 'Save assignment'}
    </button>
    {mentorsLoading && <small>Loading mentors…</small>}
    {mentorsError && <small className="admin-mentor-error" role="alert">{mentorsError}</small>}
    {error && <small className="admin-mentor-error" role="alert">{error}</small>}
  </form>
}

function AdminApprovalCard({ lead, pending, saving, onApprove, onDisapprove }) {
  return <article className="admin-lead">
    <div className="admin-lead-title">
      <div><h4>{lead.name || 'Unnamed enquiry'}</h4><span className="admin-exam-tag">{lead.exam || 'Not specified'}</span></div>
      <time>{lead.createdAt && !Number.isNaN(new Date(lead.createdAt).getTime()) ? new Date(lead.createdAt).toLocaleString() : 'Date unavailable'}</time>
      <span className={`admin-approval-status ${pending ? 'is-pending' : 'is-approved'}`}>{pending ? 'Pending review' : 'Approved'}</span>
    </div>
    <div className="admin-lead-details">
      <a href={`mailto:${lead.email}`}>{lead.email}</a>
      <a href={`tel:${lead.phone}`}>{lead.phone}</a>
      <span>{lead.classLevel}{lead.city ? ` · ${lead.city}` : ''}</span>
    </div>
    {lead.goal && <p className="admin-lead-goal">{lead.goal}</p>}
    {pending ? <div className="admin-approval-actions">
      <button className="admin-approve" type="button" onClick={() => onApprove(lead)} disabled={saving}><Check size={15}/>{saving ? 'Approving…' : 'Approve & create account'}</button>
      <button className="admin-delete-lead" type="button" onClick={() => onDisapprove(lead)} disabled={saving}>Disapprove & delete</button>
    </div> : <p className="admin-account-active">Student account is active with the server-configured student access code.</p>}
  </article>
}

function AdminDashboard({ open, promises, onClose, onLeadsChange, onSavePromises }) {
  const [authenticated, setAuthenticated] = useState(false)
  const [leads, setLeads] = useState([])
  const [students, setStudents] = useState([])
  const [mentors, setMentors] = useState([])
  const [mentorsLoading, setMentorsLoading] = useState(false)
  const [mentorsError, setMentorsError] = useState('')
  const [activeView, setActiveView] = useState('enquiries')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [recordsLoading, setRecordsLoading] = useState(false)
  const [recordsError, setRecordsError] = useState('')
  const [approvalActionId, setApprovalActionId] = useState(null)
  const [approvalError, setApprovalError] = useState('')
  const [approvalNotice, setApprovalNotice] = useState('')
  const recordRequestRef = useRef(0)
  const [contentModule, setContentModule] = useState('resources')
  const [contentItems, setContentItems] = useState([])
  const [contentTitle, setContentTitle] = useState('')
  const [contentDescription, setContentDescription] = useState('')
  const [contentDetails, setContentDetails] = useState('{}')
  const [editingContentId, setEditingContentId] = useState('')
  const [contentPublished, setContentPublished] = useState(true)
  const [contentLoading, setContentLoading] = useState(false)
  const [contentError, setContentError] = useState('')
  const [contentNotice, setContentNotice] = useState('')
  const [contentSaving, setContentSaving] = useState(false)
  const [mentorName, setMentorName] = useState('')
  const [mentorDescription, setMentorDescription] = useState('')
  const [mentorExpertise, setMentorExpertise] = useState('')
  const [mentorQualifications, setMentorQualifications] = useState('')
  const [mentorContact, setMentorContact] = useState('')
  const [editingPromises, setEditingPromises] = useState(false)
  const [promiseDraft, setPromiseDraft] = useState('')
  const [promiseError, setPromiseError] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [aiData, setAiData] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiNotice, setAiNotice] = useState('')
  const [aiActionId, setAiActionId] = useState('')

  const refreshAdminRecords = useCallback(async () => {
    const requestId = ++recordRequestRef.current
    setRecordsLoading(true)
    setRecordsError('')
    try {
      const [enquiriesResult, studentsResult] = await Promise.all([
        apiRequest('/api/admin/enquiries'),
        apiRequest('/api/admin/students'),
      ])
      if (requestId !== recordRequestRef.current) return
      setLeads(enquiriesResult.leads)
      setStudents(studentsResult.students)
      onLeadsChange(enquiriesResult.leads)
    } catch (refreshError) {
      if (requestId === recordRequestRef.current) setRecordsError(refreshError.message)
    } finally {
      if (requestId === recordRequestRef.current) setRecordsLoading(false)
    }
  }, [onLeadsChange])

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

  useEffect(() => {
    if (!open || !authenticated) return
    const interval = window.setInterval(refreshAdminRecords, 15000)
    return () => window.clearInterval(interval)
  }, [open, authenticated, refreshAdminRecords])

  useEffect(() => {
    if (!open || !authenticated || !['content', 'mentors'].includes(activeView)) return
    const module = activeView === 'mentors' ? 'mentors' : contentModule
    let active = true
    setContentLoading(true)
    setContentError('')
    apiRequest(`/api/admin/content/${module}`)
      .then(result => { if (active) setContentItems(result.items) })
      .catch(error => { if (active) setContentError(error.message) })
      .finally(() => { if (active) setContentLoading(false) })
    return () => { active = false }
  }, [open, authenticated, activeView, contentModule])

  useEffect(() => {
    if (!open || !authenticated || activeView !== 'students') return
    let active = true
    setMentorsLoading(true)
    setMentorsError('')
    apiRequest('/api/admin/content/mentors')
      .then(result => {
        if (active) setMentors(result.items.filter(item => item.published))
      })
      .catch(error => { if (active) setMentorsError(error.message) })
      .finally(() => { if (active) setMentorsLoading(false) })
    return () => { active = false }
  }, [open, authenticated, activeView])

  useEffect(() => {
    if (!open || !authenticated || activeView !== 'ai') return
    let active = true
    const pollAiData = () => apiRequest('/api/admin/ai')
      .then(result => { if (active) setAiData(result) })
      .catch(loadError => { if (active) setAiError(loadError.message) })
    setAiLoading(true)
    setAiError('')
    apiRequest('/api/admin/ai')
      .then(result => { if (active) setAiData(result) })
      .catch(error => { if (active) setAiError(error.message) })
      .finally(() => { if (active) setAiLoading(false) })
    const interval = window.setInterval(pollAiData, 15000)
    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [open, authenticated, activeView])

  async function refreshAiData() {
    setAiLoading(true)
    setAiError('')
    try {
      setAiData(await apiRequest('/api/admin/ai'))
    } catch (refreshError) {
      setAiError(refreshError.message)
    } finally {
      setAiLoading(false)
    }
  }

  async function unlockSafetyChat(escalation) {
    setAiActionId(escalation.id)
    setAiError('')
    setAiNotice('')
    try {
      await apiRequest(`/api/admin/ai-escalations/${encodeURIComponent(escalation.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'resolved',
          unlock: true,
          response: 'A Nexora admin reviewed and unlocked this safety conversation.',
        }),
      })
      await refreshAiData()
      setAiNotice(`Nexora AI has been unlocked for ${escalation.email}.`)
    } catch (unlockError) {
      setAiError(unlockError.message)
    } finally {
      setAiActionId('')
    }
  }

  async function closeDashboard() {
    if (authenticated) {
      try {
        await apiRequest('/api/admin/logout', { method: 'POST' })
      } catch (error) {
        if (error.status !== 401) {
          setError(`Sign-out request failed: ${error.message}`)
          return
        }
      }
    }
    recordRequestRef.current += 1
    setAuthenticated(false)
    setLeads([])
    setStudents([])
    setPassword('')
    setError('')
    setApprovalActionId(null)
    setApprovalError('')
    setApprovalNotice('')
    setEditingPromises(false)
    setPromiseDraft('')
    setPromiseError('')
    onClose()
  }

  async function login(e) {
    e.preventDefault()
    setError('')
    setApprovalError('')
    setApprovalNotice('')
    setLoading(true)
    try {
      await apiRequest('/api/admin/session', {
        method: 'POST',
        body: JSON.stringify({ password: password.trim() }),
      })
      const [enquiriesResult, studentsResult] = await Promise.all([
        apiRequest('/api/admin/enquiries'),
        apiRequest('/api/admin/students'),
      ])
      setLeads(enquiriesResult.leads)
      setStudents(studentsResult.students)
      setActiveView('enquiries')
      setRecordsError('')
      onLeadsChange(enquiriesResult.leads)
      setAuthenticated(true)
      setPassword('')
    } catch (loginError) {
      try {
        await apiRequest('/api/admin/logout', { method: 'POST' })
      } catch {
        // The server may be unavailable; preserve the original sign-in error.
      }
      setError(loginError.message)
    } finally {
      setLoading(false)
    }
  }

  async function logout() {
    setError('')
    try {
      await apiRequest('/api/admin/logout', { method: 'POST' })
    } catch (logoutError) {
      if (logoutError.status !== 401) {
        setError(`Sign-out request failed: ${logoutError.message}`)
        return
      }
    }
    recordRequestRef.current += 1
    setAuthenticated(false)
    setLeads([])
    setStudents([])
    setEditingPromises(false)
    setPassword('')
    setApprovalActionId(null)
    setApprovalError('')
    setApprovalNotice('')
  }

  function editPromises() {
    setPromiseDraft(promises.join('\n'))
    setPromiseError('')
    setEditingPromises(true)
  }

  function savePromises(event) {
    event.preventDefault()
    const nextPromises = promiseDraft.split('\n').map(promise => promise.trim()).filter(Boolean)
    if (!nextPromises.length) {
      setPromiseError('Add at least one promise before saving.')
      return
    }
    if (!onSavePromises(nextPromises)) {
      setPromiseError('Could not save promises in this browser. Check its storage settings and try again.')
      return
    }
    setPromiseError('')
    setEditingPromises(false)
  }

  async function deleteLead(id) {
    setDeleteError('')
    try {
      await apiRequest(`/api/admin/enquiries/${encodeURIComponent(id)}`, { method: 'DELETE' })
      const nextLeads = leads.filter(lead => lead.id !== id)
      setLeads(nextLeads)
      onLeadsChange(nextLeads)
      recordRequestRef.current += 1
      await refreshAdminRecords()
    } catch (deleteError) {
      setDeleteError(deleteError.message)
    }
  }

  async function clearLeads() {
    setDeleteError('')
    try {
      recordRequestRef.current += 1
      await apiRequest('/api/admin/enquiries', { method: 'DELETE' })
      setLeads([])
      setStudents([])
      onLeadsChange([])
    } catch (clearError) {
      setDeleteError(clearError.message)
    }
  }

  async function approveLead(lead) {
    setApprovalActionId(lead.id)
    setApprovalError('')
    setApprovalNotice('')
    try {
      const result = await apiRequest(`/api/admin/enquiries/${encodeURIComponent(lead.id)}/approve`, { method: 'POST' })
      await refreshAdminRecords()
      setApprovalNotice(result.accountCreated
        ? `${lead.email} approved. The server created a student account using the configured access code.`
        : `${lead.email} approved. The existing student account remains active.`)
    } catch (approveError) {
      setApprovalError(approveError.message)
    } finally {
      setApprovalActionId(null)
    }
  }

  async function disapproveLead(lead) {
    if (!window.confirm(`Disapprove ${lead.name || lead.email}? This permanently deletes this enquiry only.`)) return
    setApprovalActionId(lead.id)
    setApprovalError('')
    setApprovalNotice('')
    try {
      await apiRequest(`/api/admin/enquiries/${encodeURIComponent(lead.id)}`, { method: 'DELETE' })
      await refreshAdminRecords()
      setApprovalNotice(`The enquiry from ${lead.email} was disapproved and deleted.`)
    } catch (disapproveError) {
      setApprovalError(disapproveError.message)
    } finally {
      setApprovalActionId(null)
    }
  }

  async function saveStudentRecord(id, data) {
    setRecordsError('')
    try {
      await apiRequest(`/api/admin/student-records/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ data }),
      })
      await refreshAdminRecords()
      return true
    } catch (saveError) {
      setRecordsError(saveError.message)
      return false
    }
  }

  async function saveMentorAssignment(studentEmail, mentorId) {
    const result = await apiRequest('/api/admin/mentor-assignments', {
      method: 'POST',
      body: JSON.stringify({ studentEmail, mentorId }),
    })
    setStudents(current => current.map(student => student.profile.email === studentEmail
      ? { ...student, mentorAssignment: result.assignment }
      : student))
  }

  async function deleteStudentRecord(id) {
    setRecordsError('')
    try {
      await apiRequest(`/api/admin/student-records/${encodeURIComponent(id)}`, { method: 'DELETE' })
      await refreshAdminRecords()
    } catch (deleteError) {
      setRecordsError(deleteError.message)
    }
  }

  function resetContentForm() {
    setEditingContentId('')
    setContentPublished(true)
    setContentTitle('')
    setContentDescription('')
    setContentDetails('{}')
  }

  function editContent(item) {
    const extraDetails = { ...item.data }
    delete extraDetails.title
    delete extraDetails.description
    setEditingContentId(item.id)
    setContentPublished(item.published)
    setContentTitle(item.data.title || '')
    setContentDescription(item.data.description || '')
    setContentDetails(JSON.stringify(extraDetails, null, 2))
    setContentError('')
  }

  async function saveContent(event) {
    event.preventDefault()
    setContentError('')
    setContentNotice('')
    let extraDetails
    try {
      extraDetails = JSON.parse(contentDetails)
    } catch {
      setContentError('Additional details must be valid JSON.')
      return
    }
    if (!extraDetails || typeof extraDetails !== 'object' || Array.isArray(extraDetails)) {
      setContentError('Additional details must be a JSON object.')
      return
    }
    setContentSaving(true)
    try {
      const data = { ...extraDetails, title: contentTitle.trim(), description: contentDescription.trim() }
      const path = `/api/admin/content/${contentModule}${editingContentId ? `/${encodeURIComponent(editingContentId)}` : ''}`
      const result = await apiRequest(path, {
        method: editingContentId ? 'PATCH' : 'POST',
        body: JSON.stringify({ data, published: editingContentId ? contentPublished : true }),
      })
      if (editingContentId) {
        setContentItems(current => current.map(item => item.id === editingContentId ? { ...item, data, published: contentPublished } : item))
      } else {
        setContentItems(current => [result.item, ...current])
      }
      resetContentForm()
    } catch (saveError) {
      setContentError(saveError.message)
    } finally {
      setContentSaving(false)
    }
  }

  async function saveMentor(event) {
    event.preventDefault()
    setContentError('')
    setContentNotice('')
    setContentSaving(true)
    try {
      const data = {
        title: mentorName.trim(),
        description: mentorDescription.trim(),
        expertise: mentorExpertise.trim(),
        qualifications: mentorQualifications.trim(),
        contact: mentorContact.trim(),
      }
      const result = await apiRequest('/api/admin/content/mentors', {
        method: 'POST',
        body: JSON.stringify({ data, published: true }),
      })
      setContentItems(current => [result.item, ...current])
      setMentors(current => [result.item, ...current])
      setMentorName('')
      setMentorDescription('')
      setMentorExpertise('')
      setMentorQualifications('')
      setMentorContact('')
      setContentNotice(`${data.title} added and published.`)
    } catch (saveError) {
      setContentError(saveError.message)
    } finally {
      setContentSaving(false)
    }
  }

  async function toggleContentPublished(item, module = contentModule) {
    setContentError('')
    setContentNotice('')
    try {
      const result = await apiRequest(`/api/admin/content/${module}/${encodeURIComponent(item.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ data: item.data, published: !item.published }),
      })
      setContentItems(current => current.map(currentItem => currentItem.id === item.id ? { ...currentItem, published: !item.published } : currentItem))
      if (module === 'mentors') {
        setMentors(current => item.published
          ? current.filter(mentor => mentor.id !== item.id)
          : [...current, { ...item, published: true }])
      }
      if (module === 'mentors' && !item.published) {
        setStudents(current => current.map(student => student.mentorAssignment?.mentorId === item.id
          ? { ...student, mentorAssignment: null }
          : student))
        if (result.unassigned) setContentNotice(`Mentor hidden; ${result.unassigned} student assignment${result.unassigned === 1 ? '' : 's'} cleared.`)
      }
    } catch (toggleError) {
      setContentError(toggleError.message)
    }
  }

  async function deleteContent(item, module = contentModule) {
    setContentError('')
    setContentNotice('')
    try {
      const result = await apiRequest(`/api/admin/content/${module}/${encodeURIComponent(item.id)}`, { method: 'DELETE' })
      setContentItems(current => current.filter(currentItem => currentItem.id !== item.id))
      if (module === 'mentors') {
        setMentors(current => current.filter(mentor => mentor.id !== item.id))
        setStudents(current => current.map(student => student.mentorAssignment?.mentorId === item.id
          ? { ...student, mentorAssignment: null }
          : student))
        setContentNotice(`Mentor removed${result.unassigned ? `; ${result.unassigned} student assignment${result.unassigned === 1 ? '' : 's'} cleared` : ''}.`)
      }
      if (editingContentId === item.id) resetContentForm()
    } catch (deleteError) {
      setContentError(deleteError.message)
    }
  }

  if (!open) return null

  const stats = [
    { label: 'Total enquiries', value: leads.length },
    { label: 'Student accounts', value: students.length },
    { label: 'Pending approvals', value: leads.filter(lead => lead.status === 'pending').length },
    { label: 'NEET', value: leads.filter(lead => lead.exam === 'NEET').length },
    { label: 'MHT-CET', value: leads.filter(lead => lead.exam === 'MHT-CET').length },
    { label: 'JEE', value: leads.filter(lead => lead.exam === 'JEE').length },
    { label: 'Boards', value: leads.filter(lead => lead.exam === 'Boards').length },
  ]

  return <div className="admin-overlay" onMouseDown={e => e.target === e.currentTarget && closeDashboard()}>
    <section className="admin-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-title">
      <header className="admin-topbar">
        <div className="admin-heading">
          <img className="portal-brand-logo" src="/nexora-logo.png?v=3" alt="Nexora"/>
          <div><h2 id="admin-title">Admin dashboard</h2></div>
        </div>
        <button className="admin-icon-button" type="button" onClick={closeDashboard} aria-label="Close admin dashboard"><X size={20}/></button>
      </header>

      {authenticated ? <div className="admin-dashboard">
        {editingPromises ? <>
          <div className="admin-dashboard-header">
            <div><h3>Edit Nexora promises</h3><p>Enter one promise per line.</p></div>
            <button className="admin-logout" type="button" onClick={() => setEditingPromises(false)}><ArrowLeft size={15}/> Back to enquiries</button>
          </div>
          <form className="promise-editor" onSubmit={savePromises}>
            <label htmlFor="promise-draft">Promises shown to visitors</label>
            <textarea id="promise-draft" value={promiseDraft} onChange={event => { setPromiseDraft(event.target.value); setPromiseError('') }} rows={7}/>
            <small>Saved only in this browser. The fixed principles shown in the public promises panel cannot be changed here.</small>
            {promiseError && <p className="promise-editor-error" role="alert">{promiseError}</p>}
            <button className="admin-login-button" type="submit">Save promises</button>
          </form>
        </> : <>
          <div className="admin-dashboard-header">
            <div><h3>Enquiry overview</h3><p>Enquiries saved on the Nexora server</p></div>
            <div className="admin-dashboard-actions">
              <button className="admin-manage-promises" type="button" onClick={editPromises}><FilePenLine size={15}/> Manage promises</button>
              <button className="admin-logout" type="button" onClick={logout}><LogOut size={15}/> Log out</button>
            </div>
          </div>
          <div className="admin-stats">{stats.map(stat => <article className="admin-stat" key={stat.label}><span>{stat.label}</span><strong data-motion-counter>{stat.value}</strong></article>)}</div>
          <div className="admin-record-tabs" role="group" aria-label="Admin records">
            <button type="button" aria-pressed={activeView === 'enquiries'} onClick={() => setActiveView('enquiries')}><Users size={15}/> Enquiries</button>
            <button type="button" aria-pressed={activeView === 'approvals'} onClick={() => setActiveView('approvals')}><ShieldCheck size={15}/> Enquiry approvals <span className="admin-tab-count">{leads.filter(lead => lead.status === 'pending').length}</span></button>
            <button type="button" aria-pressed={activeView === 'students'} onClick={() => { setActiveView('students'); refreshAdminRecords() }}><GraduationCap size={15}/> Student records</button>
            <button type="button" aria-pressed={activeView === 'mentors'} onClick={() => setActiveView('mentors')}><UserPlus size={15}/> Mentor management</button>
            <button type="button" aria-pressed={activeView === 'content'} onClick={() => setActiveView('content')}><FilePenLine size={15}/> Module management</button>
            <button type="button" aria-pressed={activeView === 'joinus'} onClick={() => setActiveView('joinus')}><UserPlus size={15}/> Join Us Management</button>
            <button type="button" aria-pressed={activeView === 'ai'} onClick={() => setActiveView('ai')}><BrainCircuit size={15}/> Nexora AI</button>
          </div>
          {recordsError && <p className="admin-delete-error" role="alert">Could not refresh records: {recordsError}</p>}
          {activeView === 'approvals' ? <>
            <div className="admin-leads-header">
              <div><h3>Enquiry approvals</h3><span>Approve to activate a server-side student account, or disapprove to delete that enquiry.</span></div>
              <button className="admin-clear" type="button" onClick={refreshAdminRecords} disabled={recordsLoading}>{recordsLoading ? 'Refreshing…' : 'Refresh enquiries'}</button>
            </div>
            {approvalError && <p className="admin-delete-error" role="alert">{approvalError}</p>}
            {approvalNotice && <p className="admin-approval-notice" role="status">{approvalNotice}</p>}
            <section className="admin-approval-section">
              <div className="admin-leads-header"><div><h3>Pending review</h3><span>{leads.filter(lead => lead.status === 'pending').length} awaiting a decision</span></div></div>
              {leads.some(lead => lead.status === 'pending') ? <div className="admin-lead-list">{leads.filter(lead => lead.status === 'pending').map(lead =>
                <AdminApprovalCard key={lead.id} lead={lead} pending saving={approvalActionId === lead.id} onApprove={approveLead} onDisapprove={disapproveLead}/>,
              )}</div> : <div className="admin-empty"><ShieldCheck size={22}/><strong>No enquiries awaiting approval</strong><span>New enquiries will appear here for review.</span></div>}
            </section>
            <section className="admin-approval-section">
              <div className="admin-leads-header"><div><h3>Approved accounts</h3><span>{leads.filter(lead => lead.status === 'approved').length} approved enquiries</span></div></div>
              {leads.some(lead => lead.status === 'approved') ? <div className="admin-lead-list">{leads.filter(lead => lead.status === 'approved').map(lead =>
                <AdminApprovalCard key={lead.id} lead={lead} pending={false} saving={false}/>,
              )}</div> : <div className="admin-empty"><Users size={22}/><strong>No approved enquiries yet</strong><span>Approving an enquiry creates its student account.</span></div>}
            </section>
          </> : activeView === 'enquiries' ? <>
          <div className="admin-leads-header">
            <div><h3>Recent enquiries</h3><span>{leads.length} total</span></div>
            <button className="admin-clear" type="button" onClick={clearLeads} disabled={!leads.length}><Trash2 size={15}/> Clear all</button>
          </div>
          {deleteError && <p className="admin-delete-error" role="alert">{deleteError}</p>}
          {leads.length ? <div className="admin-lead-list">{leads.map(lead => <article className="admin-lead" key={lead.id}>
            <div className="admin-lead-title"><div><h4>{lead.name || 'Unnamed enquiry'}</h4><span className="admin-exam-tag">{lead.exam || 'Not specified'}</span></div><span className={`admin-approval-status ${lead.status === 'approved' ? 'is-approved' : 'is-pending'}`}>{lead.status === 'approved' ? 'Approved' : 'Pending'}</span><time>{lead.createdAt && !Number.isNaN(new Date(lead.createdAt).getTime()) ? new Date(lead.createdAt).toLocaleString() : 'Date unavailable'}</time><button className="admin-delete-lead" type="button" onClick={() => deleteLead(lead.id)} aria-label={`Delete enquiry from ${lead.name || 'unnamed contact'}`} title="Delete this enquiry"><Trash2 size={15}/><span>Delete</span></button></div>
            <div className="admin-lead-details">
              <a href={`mailto:${lead.email}`}>{lead.email}</a>
              <a href={`tel:${lead.phone}`}>{lead.phone}</a>
              <span>{lead.classLevel}{lead.city ? ` · ${lead.city}` : ''}</span>
            </div>
            {lead.goal && <p className="admin-lead-goal">{lead.goal}</p>}
          </article>)}</div> : <div className="admin-empty"><Users size={24}/><strong>No enquiries yet</strong><span>New enquiries saved on the server will appear here.</span></div>}
          </> : activeView === 'students' ? <>
            <div className="admin-leads-header">
              <div><h3>Student records</h3><span>{students.length} accounts</span></div>
              <button className="admin-clear" type="button" onClick={refreshAdminRecords} disabled={recordsLoading}>{recordsLoading ? 'Refreshing…' : 'Refresh records'}</button>
            </div>
            {recordsLoading && !students.length ? <div className="motion-skeleton-list" role="status" aria-label="Loading student records"><span className="motion-skeleton"/><span className="motion-skeleton"/><span className="motion-skeleton"/></div> : students.length ? <div className="admin-student-list">{students.map(student => {
              const { profile, tasks, enquiries: studentEnquiries, records: studentRecords = [] } = student
              const completedTasks = tasks.filter(task => task.done).length
              return <article className="admin-student" key={profile.email}>
                <div className="admin-student-heading">
                  <div><h4>{profile.name || 'Student name not added'}</h4><span>{profile.email}</span></div>
                  <span className="admin-exam-tag">{profile.classLevel || 'Class not set'}</span>
                </div>
                <p className="admin-student-summary">{tasks.length} saved tasks · {completedTasks} completed · {studentRecords.length} module records · {studentEnquiries.length} enquiries</p>
                <AdminMentorAssignment
                  student={student}
                  mentors={mentors}
                  mentorsLoading={mentorsLoading}
                  mentorsError={mentorsError}
                  onSave={saveMentorAssignment}
                />
                <details className="admin-student-details">
                  <summary>View saved student data</summary>
                  <div className="admin-student-fields">
                    {studentProfileFields.map(([label, field]) => <span key={field}><small>{label}</small>{profile[field] || 'Not provided'}</span>)}
                  </div>
                  <section>
                    <h5>Study planner</h5>
                    {tasks.length ? <ul>{tasks.map(task => <li key={task.id}><span>{task.title} · {task.subject}{task.dueDate ? ` · Due ${task.dueDate}` : ''}</span><strong>{task.done ? 'Completed' : 'Pending'}</strong></li>)}</ul> : <p>No saved study tasks.</p>}
                  </section>
                  <section>
                    <h5>Student module activity</h5>
                    {studentRecords.length ? studentRecords.map(record => <AdminStudentRecord key={record.id} record={record} onSave={saveStudentRecord} onDelete={deleteStudentRecord}/>) : <p>No module activity recorded yet.</p>}
                  </section>
                  <section>
                    <h5>Enquiry history</h5>
                    {studentEnquiries.length ? studentEnquiries.map(enquiry => <div className="admin-student-enquiry" key={enquiry.id}>
                      <strong>{enquiry.exam} · {enquiry.classLevel}</strong>
                      <span>{enquiry.phone}{enquiry.city ? ` · ${enquiry.city}` : ''}</span>
                      <time>{new Date(enquiry.createdAt).toLocaleString()}</time>
                      {enquiry.goal && <p>{enquiry.goal}</p>}
                    </div>) : <p>No enquiry history.</p>}
                  </section>
                </details>
              </article>
            })}</div> : <div className="admin-empty"><GraduationCap size={24}/><strong>No student accounts yet</strong><span>Student accounts are created when enquiries are approved.</span></div>}
          </> : activeView === 'mentors' ? <section className="admin-content-manager">
            <div className="admin-leads-header">
              <div><h3>Mentor management</h3><span>Add mentors here, then assign them to students in Student records.</span></div>
            </div>
            {contentError && <p className="admin-delete-error" role="alert">{contentError}</p>}
            {contentNotice && <p className="admin-content-notice" role="status">{contentNotice}</p>}
            <form className="admin-content-form" onSubmit={saveMentor}>
              <h4>Add a mentor</h4>
              <label>Mentor name<input value={mentorName} onChange={event => setMentorName(event.target.value)} maxLength={150} required/></label>
              <label>About the mentor<textarea value={mentorDescription} onChange={event => setMentorDescription(event.target.value)} rows={3} maxLength={3000}/></label>
              <label>Expertise<input value={mentorExpertise} onChange={event => setMentorExpertise(event.target.value)} maxLength={300}/></label>
              <label>Qualifications<input value={mentorQualifications} onChange={event => setMentorQualifications(event.target.value)} maxLength={500}/></label>
              <label>Contact email<input type="email" value={mentorContact} onChange={event => setMentorContact(event.target.value)} maxLength={254} required/></label>
              <small>Mentors use this email with the shared mentor password to sign in.</small>
              <div className="admin-content-actions">
                <button className="admin-login-button" type="submit" disabled={contentSaving}>{contentSaving ? 'Adding mentor…' : 'Add mentor'}</button>
              </div>
            </form>
            <div className="admin-content-items">
              <h4>Mentors ({contentItems.length})</h4>
              {contentLoading ? <p>Loading mentors…</p> : contentItems.length ? contentItems.map(item => <article className="admin-content-item" key={item.id}>
                <div><strong>{item.data.title}</strong><p>{item.data.description || item.data.expertise || 'No description'}</p><small>{item.published ? 'Available for assignment' : 'Hidden from students'}</small></div>
                <div className="admin-content-item-actions">
                  <button className="admin-logout" type="button" onClick={() => toggleContentPublished(item, 'mentors')}>{item.published ? 'Hide' : 'Publish'}</button>
                  <button className="admin-delete-lead" type="button" onClick={() => deleteContent(item, 'mentors')}>Remove mentor</button>
                </div>
              </article>) : <div className="admin-empty"><GraduationCap size={22}/><strong>No mentors yet</strong><span>Use the form above to add a mentor.</span></div>}
            </div>
          </section> : activeView === 'joinus' ? <JoinUsManagement/> : activeView === 'ai' ? <section className="admin-content-manager">
            <div className="admin-leads-header">
              <div><h3>Nexora AI management</h3><span>Usage, moderation escalations and response feedback</span></div>
              <button className="admin-clear" type="button" onClick={refreshAiData} disabled={aiLoading}>{aiLoading ? 'Refreshing…' : 'Refresh AI data'}</button>
            </div>
            {aiError && <p className="admin-delete-error" role="alert">{aiError}</p>}
            {aiNotice && <p className="admin-approval-notice" role="status">{aiNotice}</p>}
            {aiLoading && !aiData ? <div className="motion-skeleton-list" role="status" aria-label="Loading AI management data"><span className="motion-skeleton"/><span className="motion-skeleton"/><span className="motion-skeleton"/></div> : aiData && <>
              <div className="admin-stats">
                <article className="admin-stat"><span>Requests today</span><strong data-motion-counter>{aiData.usageToday.requests}</strong></article>
                <article className="admin-stat"><span>Input tokens today</span><strong data-motion-counter>{aiData.usageToday.inputTokens}</strong></article>
                <article className="admin-stat"><span>Output tokens today</span><strong data-motion-counter>{aiData.usageToday.outputTokens}</strong></article>
                <article className="admin-stat"><span>Saved conversations</span><strong data-motion-counter>{aiData.conversations}</strong></article>
                <article className="admin-stat"><span>Open escalations</span><strong data-motion-counter>{aiData.escalations.filter(item => item.status !== 'resolved').length}</strong></article>
              </div>
              <div className="admin-student">
                <div className="admin-student-heading"><div><h4>AI model settings</h4><span>Server environment configuration</span></div></div>
                <div className="admin-student-fields">
                  <span><small>Provider</small>{aiData.settings.providerConfigured ? 'Connected provider' : 'Local guided mode'}</span>
                  <span><small>Model</small>Configured AI model</span>
                  <span><small>Student limits</small>{aiData.settings.dailyLimitPerStudent}/day · {aiData.settings.monthlyLimitPerStudent}/month</span>
                </div>
              </div>
              <div className="admin-student">
                <div className="admin-student-heading"><div><h4>Response feedback</h4><span>Helpful and incorrect-answer reports</span></div></div>
                <p className="admin-student-summary">{aiData.feedback.map(item => `${item.rating === 1 ? 'Helpful' : 'Incorrect'}: ${item.count}`).join(' · ') || 'No feedback yet'}</p>
              </div>
              <div className="admin-leads-header"><div><h3>Student AI conversations</h3><span>Authorised complete transcript review</span></div></div>
              {aiData.conversationDetails?.length ? <div className="admin-lead-list">{aiData.conversationDetails.map(conversation => <details className="admin-lead" key={conversation.id}>
                <summary className="admin-lead-title">
                  <div><h4>{conversation.title || 'Untitled conversation'}</h4><span className={`admin-approval-status ${conversation.studentAiLocked ? 'is-pending' : 'is-approved'}`}>{conversation.studentAiLocked ? 'Student AI locked' : conversation.locked ? 'Conversation locked' : 'Active'}</span></div>
                  <time>{new Date(conversation.updatedAt).toLocaleString()}</time>
                </summary>
                <div className="admin-lead-details"><span>{conversation.studentName}</span><span>{conversation.email}</span><span>Conversation ID: {conversation.id}</span></div>
                <div className="admin-escalation-context">
                  {Array.isArray(conversation.messages) && conversation.messages.length ? conversation.messages.map((message, index) => <p key={`${conversation.id}-${index}`}><strong>{message.role === 'user' ? 'Student' : 'Nexora AI'}:</strong> {message.content}</p>) : <p>No messages saved.</p>}
                </div>
              </details>)}</div> : <div className="admin-empty"><BrainCircuit size={22}/><strong>No conversations yet</strong><span>Student conversations will appear here after they are saved.</span></div>}
              <div className="admin-leads-header"><div><h3>AI escalations</h3><span>Safety alerts are routed automatically; other support requests may be student-initiated.</span></div></div>
              {aiData.escalations.length ? <div className="admin-lead-list">{aiData.escalations.map(item => <article className="admin-lead" key={item.id}>
                <div className="admin-lead-title"><div><h4>{item.reason}</h4><span className={`admin-approval-status ${item.studentAiLocked ? 'is-pending' : 'is-approved'}`}>{item.studentAiLocked ? 'All student AI locked' : item.status}</span></div><time>{new Date(item.createdAt).toLocaleString()}</time></div>
                <div className="admin-lead-details"><span>{item.email}</span>{item.mentorId && <span>Routed to assigned mentor</span>}{item.safetyFlag && <span>Automatic safety review · student consent not requested</span>}</div>
                {item.context?.context && <div className="admin-escalation-context"><strong>Shared conversation excerpt</strong><FormattedText text={item.context.context}/></div>}
                {item.response && <p className="admin-lead-goal">Mentor/admin response: {item.response}</p>}
                {item.safetyFlag && item.studentAiLocked && <div className="admin-approval-actions"><button className="admin-approve" type="button" onClick={() => unlockSafetyChat(item)} disabled={aiActionId === item.id}>{aiActionId === item.id ? 'Unlocking…' : 'Unlock student AI'}</button></div>}
              </article>)}</div> : <div className="admin-empty"><BrainCircuit size={22}/><strong>No AI escalations</strong><span>Safety and unresolved-doubt requests appear here.</span></div>}
            </>}
          </section> : <section className="admin-content-manager">
            <div className="admin-leads-header">
              <div><h3>Manage student modules</h3><span>Published items appear in the student dashboard.</span></div>
              <select aria-label="Content module" value={contentModule} onChange={event => { setContentModule(event.target.value); resetContentForm() }}>
                {adminContentModules.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
              </select>
            </div>
            {contentError && <p className="admin-delete-error" role="alert">{contentError}</p>}
            {contentNotice && <p className="admin-content-notice" role="status">{contentNotice}</p>}
            <form className="admin-content-form" onSubmit={saveContent}>
              <h4>{editingContentId ? 'Edit module item' : 'Add module item'}</h4>
              <label>Title<input value={contentTitle} onChange={event => setContentTitle(event.target.value)} maxLength={150} required/></label>
              <label>Description<textarea value={contentDescription} onChange={event => setContentDescription(event.target.value)} rows={3} maxLength={3000}/></label>
              <label>Additional details (JSON)<textarea value={contentDetails} onChange={event => setContentDetails(event.target.value)} rows={6} spellCheck="false" aria-describedby="admin-content-help"/></label>
              <small id="admin-content-help">Add module-specific JSON fields. Tests require a questions array with prompt, options, answerIndex, and optional explanation; set durationMinutes for timed tests. Other modules can use fields such as url, subject, qualifications, or contact.</small>
              {contentError && <p className="admin-delete-error" role="alert">{contentError}</p>}
              <div className="admin-content-actions">
                {editingContentId && <button className="admin-logout" type="button" onClick={resetContentForm}>Cancel edit</button>}
                <button className="admin-login-button" type="submit" disabled={contentSaving}>{contentSaving ? 'Saving…' : editingContentId ? 'Save changes' : 'Publish item'}</button>
              </div>
            </form>
            <div className="admin-content-items">
              <h4>{adminContentModules.find(([value]) => value === contentModule)?.[1]} ({contentItems.length})</h4>
              {contentLoading ? <p>Loading module items…</p> : contentItems.length ? contentItems.map(item => <article className="admin-content-item" key={item.id}>
                <div><strong>{item.data.title}</strong><p>{item.data.description || 'No description'}</p><small>{item.published ? 'Published' : 'Hidden from students'}</small></div>
                <div className="admin-content-item-actions">
                  <button className="admin-logout" type="button" onClick={() => editContent(item)}>Edit</button>
                  <button className="admin-logout" type="button" onClick={() => toggleContentPublished(item)}>{item.published ? 'Unpublish' : 'Publish'}</button>
                  <button className="admin-delete-lead" type="button" onClick={() => deleteContent(item)}>Delete</button>
                </div>
              </article>) : <div className="admin-empty"><FilePenLine size={22}/><strong>No items yet</strong><span>Create and publish content for this student module.</span></div>}
            </div>
          </section>}
        </>}
      </div> : <form className="admin-login" onSubmit={login}>
        <span className="admin-login-icon"><ShieldCheck size={24}/></span>
        <h3>Admin access</h3>
        <p>Enter the server-verified admin password to continue.</p>
        <label htmlFor="admin-password">Password</label>
        <input id="admin-password" type="password" inputMode="numeric" pattern="[0-9]{4}" minLength={4} maxLength={4} autoComplete="current-password" value={password} onChange={e => { setPassword(e.target.value.replace(/\D/g, '').slice(0, 4)); setError('') }} placeholder="Enter 4-digit password" required/>
        {error && <span className="admin-login-error" role="alert">{error}</span>}
        <button className="admin-login-button" type="submit" disabled={loading}>{loading ? 'Checking…' : 'Unlock dashboard'}</button>
        <small>Admin access is validated by the Nexora server. Configure its password in the server environment.</small>
      </form>}
      <NexoraMascot context={authenticated ? 'admin' : 'admin-entry'} onAction={() => {
        if (authenticated) {
          setActiveView('students')
          refreshAdminRecords()
        } else {
          closeDashboard()
        }
      }}/>
    </section>
  </div>
}

export default AdminDashboard
