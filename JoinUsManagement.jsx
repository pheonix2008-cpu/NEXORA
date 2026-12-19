import { useEffect, useState } from 'react'
import { BriefcaseBusiness, Plus, Save, Search, Trash2 } from 'lucide-react'
import { apiRequest } from './api'

const emptyOpportunity = {
  title: '', department: '', category: 'Core Team', shortDescription: '', fullDescription: '',
  responsibilities: '', eligibility: '', qualifications: '', requiredSkills: '', preferredSkills: '',
  experience: '', workArrangement: 'Remote', employmentType: 'Full-time', timeCommitment: '',
  compensation: '', applicationDeadline: '', selectionProcess: '', customQuestions: [],
  resumeRequired: true, status: 'draft',
}

function JoinUsManagement() {
  const [active, setActive] = useState('overview')
  const [overview, setOverview] = useState(null)
  const [opportunities, setOpportunities] = useState([])
  const [applications, setApplications] = useState([])
  const [draft, setDraft] = useState(emptyOpportunity)
  const [editingId, setEditingId] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [questionText, setQuestionText] = useState('')

  async function refresh() {
    try {
      const [overviewResult, opportunityResult, applicationResult] = await Promise.all([
        apiRequest('/api/admin/join-us/overview'),
        apiRequest('/api/admin/join-us/opportunities'),
        apiRequest('/api/admin/join-us/applications'),
      ])
      setOverview(overviewResult)
      setOpportunities(opportunityResult.opportunities || [])
      setApplications(applicationResult.applications || [])
    } catch (refreshError) { setError(refreshError.message) }
  }

  useEffect(() => { refresh() }, [])

  function update(key, value) { setDraft(current => ({ ...current, [key]: value })) }

  function edit(opportunity) {
    setEditingId(opportunity.id)
    setDraft({
      title: opportunity.title || '', department: opportunity.department || '', category: opportunity.category || 'Core Team',
      shortDescription: opportunity.shortDescription || '', fullDescription: opportunity.fullDescription || '',
      responsibilities: opportunity.responsibilities || '', eligibility: opportunity.eligibility || '',
      qualifications: opportunity.qualifications || '', requiredSkills: opportunity.requiredSkills || '',
      preferredSkills: opportunity.preferredSkills || '', experience: opportunity.experience || '',
      workArrangement: opportunity.workArrangement || 'Remote', employmentType: opportunity.employmentType || 'Full-time',
      timeCommitment: opportunity.timeCommitment || '', compensation: opportunity.compensation || '',
      applicationDeadline: opportunity.applicationDeadline || '', selectionProcess: opportunity.selectionProcess || '',
      customQuestions: opportunity.customQuestions || [], resumeRequired: opportunity.resumeRequired !== false,
      status: opportunity.status || 'draft',
    })
    setActive('editor')
  }

  async function save(status) {
    setError(''); setMessage('')
    if (!draft.title.trim() || !draft.department.trim()) { setError('Title and department are required.'); return }
    try {
      const body = { ...draft, status }
      if (editingId) await apiRequest(`/api/admin/join-us/opportunities/${editingId}`, { method: 'PATCH', body: JSON.stringify(body) })
      else await apiRequest('/api/admin/join-us/opportunities', { method: 'POST', body: JSON.stringify(body) })
      setMessage(status === 'published' ? 'Opportunity published.' : 'Opportunity saved as draft.')
      setEditingId(''); setDraft(emptyOpportunity); await refresh()
      setActive('opportunities')
    } catch (saveError) { setError(saveError.message) }
  }

  async function setOpportunityStatus(opportunity, status) {
    setError('')
    try {
      await apiRequest(`/api/admin/join-us/opportunities/${opportunity.id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
      await refresh()
      setMessage(`Opportunity ${status}.`)
    } catch (statusError) { setError(statusError.message) }
  }

  async function deleteOpportunity(opportunity) {
    if (!window.confirm(`Delete "${opportunity.title}"? Its applications will also be deleted.`)) return
    try { await apiRequest(`/api/admin/join-us/opportunities/${opportunity.id}`, { method: 'DELETE' }); await refresh(); setMessage('Opportunity deleted.') }
    catch (deleteError) { setError(deleteError.message) }
  }

  async function updateApplication(application, patch) {
    try { await apiRequest(`/api/admin/join-us/applications/${application.id}`, { method: 'PATCH', body: JSON.stringify(patch) }); await refresh() }
    catch (updateError) { setError(updateError.message) }
  }

  const filteredApplications = applications.filter(application =>
    (!statusFilter || application.applicationStatus === statusFilter)
    && (!search || `${application.applicantName} ${application.email}`.toLowerCase().includes(search.toLowerCase()))
  )

  return <section className="admin-content-manager join-admin">
    <div className="admin-leads-header">
      <div><h3>Join Us Management</h3><span>Recruitment opportunities and applications</span></div>
      <button className="admin-login-button" type="button" onClick={() => { setEditingId(''); setDraft(emptyOpportunity); setActive('editor') }}><Plus size={15}/> Create opportunity</button>
    </div>
    {message && <p className="admin-approval-notice" role="status">{message}</p>}
    {error && <p className="admin-delete-error" role="alert">{error}</p>}
    <div className="admin-record-tabs" role="group" aria-label="Join Us management">
      {['overview','opportunities','applications'].map(tab => <button type="button" key={tab} aria-pressed={active === tab} onClick={() => setActive(tab)}>{tab[0].toUpperCase()+tab.slice(1)}</button>)}
    </div>
    {active === 'overview' && overview && <>
      <div className="admin-stats">
        <article className="admin-stat"><span>Total opportunities</span><strong>{overview.opportunities.total}</strong></article>
        <article className="admin-stat"><span>Active opportunities</span><strong>{overview.opportunities.active}</strong></article>
        <article className="admin-stat"><span>Draft opportunities</span><strong>{overview.opportunities.draft}</strong></article>
        <article className="admin-stat"><span>Paused opportunities</span><strong>{overview.opportunities.paused}</strong></article>
        <article className="admin-stat"><span>Closed opportunities</span><strong>{overview.opportunities.closed}</strong></article>
        <article className="admin-stat"><span>Total applications</span><strong>{overview.applications.total}</strong></article>
        <article className="admin-stat"><span>New applications</span><strong>{overview.applications.newApplications}</strong></article>
        <article className="admin-stat"><span>Under review</span><strong>{overview.applications.underReview}</strong></article>
        <article className="admin-stat"><span>Shortlisted</span><strong>{overview.applications.shortlisted}</strong></article>
      </div>
      <div className="admin-leads-header"><div><h3>Recently submitted applications</h3></div></div>
      {overview.applications.recent?.length ? <div className="admin-lead-list">{overview.applications.recent.map(application => <article className="admin-lead" key={application.reference_id}>
        <div className="admin-lead-title"><div><h4>{application.applicant_name}</h4><span className="admin-exam-tag">{application.opportunity_title}</span></div><time>{new Date(application.created_at).toLocaleString()}</time></div>
        <div className="admin-lead-details"><span>{application.email}</span><span>{application.application_status}</span><span>{application.reference_id}</span></div>
      </article>)}</div> : <div className="admin-empty"><BriefcaseBusiness size={22}/><strong>No applications yet</strong></div>}
    </>}
    {active === 'opportunities' && <div className="admin-content-items">
      {opportunities.map(opportunity => <article className="admin-content-item" key={opportunity.id}>
        <div><strong>{opportunity.title}</strong><p>{opportunity.department} · {opportunity.category} · {opportunity.status}</p></div>
        <div className="admin-content-item-actions">
          <button className="admin-logout" type="button" onClick={() => edit(opportunity)}>Edit</button>
          {opportunity.status === 'published' ? <button className="admin-logout" type="button" onClick={() => setOpportunityStatus(opportunity,'paused')}>Pause</button> : opportunity.status === 'paused' ? <button className="admin-logout" type="button" onClick={() => setOpportunityStatus(opportunity,'published')}>Resume</button> : <button className="admin-logout" type="button" onClick={() => setOpportunityStatus(opportunity,'published')}>Publish</button>}
          {opportunity.status !== 'closed' && <button className="admin-logout" type="button" onClick={() => setOpportunityStatus(opportunity,'closed')}>Close</button>}
          <button className="admin-delete-lead" type="button" onClick={() => deleteOpportunity(opportunity)}><Trash2 size={14}/> Delete</button>
        </div>
      </article>)}
      {!opportunities.length && <div className="admin-empty"><BriefcaseBusiness size={22}/><strong>No opportunities yet</strong></div>}
    </div>}
    {active === 'editor' && <form className="admin-content-form" onSubmit={event => { event.preventDefault(); save(draft.status === 'published' ? 'published' : 'draft') }}>
      <h4>{editingId ? 'Edit opportunity' : 'Create opportunity'}</h4>
      <div className="join-admin-grid">
        <label>Opportunity title *<input value={draft.title} onChange={e=>update('title',e.target.value)} required/></label>
        <label>Department *<input value={draft.department} onChange={e=>update('department',e.target.value)} required/></label>
        <label>Category<select value={draft.category} onChange={e=>update('category',e.target.value)}><option>Core Team</option><option>Internships</option><option>Volunteering</option></select></label>
        <label>Employment type<select value={draft.employmentType} onChange={e=>update('employmentType',e.target.value)}><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option><option>Volunteer</option></select></label>
        <label>Work arrangement<select value={draft.workArrangement} onChange={e=>update('workArrangement',e.target.value)}><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label>
        <label>Application deadline<input type="datetime-local" value={draft.applicationDeadline} onChange={e=>update('applicationDeadline',e.target.value)}/></label>
        <label>Time commitment<input value={draft.timeCommitment} onChange={e=>update('timeCommitment',e.target.value)}/></label>
        <label>Compensation / stipend<input value={draft.compensation} onChange={e=>update('compensation',e.target.value)}/></label>
      </div>
      <label>Short description<textarea rows={3} value={draft.shortDescription} onChange={e=>update('shortDescription',e.target.value)} /></label>
      <label>Full description<textarea rows={5} value={draft.fullDescription} onChange={e=>update('fullDescription',e.target.value)} /></label>
      <label>Responsibilities<textarea rows={5} value={draft.responsibilities} onChange={e=>update('responsibilities',e.target.value)} /></label>
      <label>Eligibility<textarea rows={3} value={draft.eligibility} onChange={e=>update('eligibility',e.target.value)} /></label>
      <label>Required qualifications<textarea rows={3} value={draft.qualifications} onChange={e=>update('qualifications',e.target.value)} /></label>
      <label>Required skills<input value={draft.requiredSkills} onChange={e=>update('requiredSkills',e.target.value)} /></label>
      <label>Preferred skills<input value={draft.preferredSkills} onChange={e=>update('preferredSkills',e.target.value)} /></label>
      <label>Experience requirements<input value={draft.experience} onChange={e=>update('experience',e.target.value)} /></label>
      <label>Selection process<textarea rows={3} value={draft.selectionProcess} onChange={e=>update('selectionProcess',e.target.value)} /></label>
      <label className="join-admin-check"><input type="checkbox" checked={draft.resumeRequired} onChange={e=>update('resumeRequired',e.target.checked)} /> Resume required</label>
      <div className="join-admin-questions"><strong>Custom application questions</strong>{draft.customQuestions.map((question,index)=><div key={question.id}><input value={question.label} onChange={e=>update('customQuestions',draft.customQuestions.map((item,i)=>i===index?{...item,label:e.target.value}:item))}/><label><input type="checkbox" checked={question.required} onChange={e=>update('customQuestions',draft.customQuestions.map((item,i)=>i===index?{...item,required:e.target.checked}:item))}/> Required</label><button type="button" onClick={()=>update('customQuestions',draft.customQuestions.filter((_,i)=>i!==index))}>Remove</button></div>)}
        <div><input value={questionText} onChange={e=>setQuestionText(e.target.value)} placeholder="Add a question"/><button type="button" onClick={()=>{if(questionText.trim()){update('customQuestions',[...draft.customQuestions,{id:`question-${draft.customQuestions.length+1}`,label:questionText.trim(),required:false}]);setQuestionText('')}}}>Add question</button></div>
      </div>
      <div className="admin-content-actions"><button className="admin-clear" type="button" onClick={()=>save('draft')}>Save as Draft</button><button className="admin-login-button" type="button" onClick={()=>save('published')}>Publish Opportunity</button></div>
    </form>}
    {active === 'applications' && <>
      <div className="join-admin-app-filters"><label><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search applicant name or email"/></label><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option value="">All statuses</option>{['New Application','Under Review','Shortlisted','Interview Scheduled','Selected','Rejected'].map(status=><option key={status}>{status}</option>)}</select></div>
      {filteredApplications.map(application=><details className="admin-lead join-admin-application" key={application.id}>
        <summary className="admin-lead-title"><div><h4>{application.applicantName}</h4><span className="admin-exam-tag">{application.applicationStatus}</span></div><time>{new Date(application.createdAt).toLocaleString()}</time></summary>
        <div className="admin-lead-details"><a href={`mailto:${application.email}`}>{application.email}</a><a href={`tel:${application.phone}`}>{application.phone}</a><span>{application.opportunityTitle}</span><span>{application.referenceId}</span></div>
        {application.education && <p>Education/status: {application.education}</p>}
        {application.organization && <p>Organization: {application.organization}</p>}
        {application.skills && <p>Skills: {application.skills}</p>}
        {application.introduction && <p>Motivation: {application.introduction}</p>}
        {application.resumeId && <p><a href={`/api/admin/join-us/resumes/${application.resumeId}`}>Download resume: {application.resumeName}</a></p>}
        <label>Application status<select value={application.applicationStatus} onChange={e=>updateApplication(application,{applicationStatus:e.target.value})}>{['New Application','Under Review','Shortlisted','Interview Scheduled','Selected','Rejected'].map(status=><option key={status}>{status}</option>)}</select></label>
        <label>Private internal notes<textarea defaultValue={application.adminNotes} rows={4} onBlur={e=>updateApplication(application,{adminNotes:e.target.value})}/></label>
      </details>)}
      {!filteredApplications.length && <div className="admin-empty"><Search size={22}/><strong>No applications found</strong></div>}
    </>}
  </section>
}

export default JoinUsManagement
