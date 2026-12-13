import { useEffect, useMemo, useRef, useState } from 'react'
import { apiRequest } from './api'
import { ArrowDownToLine, Bookmark, Check, ChevronRight, Clock3, ExternalLink, FileText, Plus, Send, ShieldCheck, Trash2 } from 'lucide-react'

const pageInfo = {
  progress: ['Academic progress', 'Track practice scores and identify topics that need more attention.'],
  tests: ['Mock tests', 'Take admin-published practice tests and review your saved results.'],
  resources: ['Learning resources', 'Search, open and bookmark study materials.'],
  mentor: ['My mentor', 'Connect with the mentor assigned to you and request a guidance session.'],
  doubts: ['Doubt support', 'Submit a question and follow its resolution.'],
  community: ['Community', 'Share questions, reply to students and report concerns.'],
  reports: ['Performance reports', 'Review your saved performance and export a summary.'],
  career: ['Career guidance', 'Explore college, counselling and career information.'],
  achievements: ['Achievements', 'See learning milestones and active challenges.'],
  notifications: ['Notifications', 'Read announcements and manage your notification preferences.'],
  support: ['Help & support', 'Browse support articles and create a support request.'],
  settings: ['Settings', 'Manage your study preferences and privacy controls.'],
}

const pageModules = {
  progress: { records: ['progress'], content: [] },
  tests: { records: ['test_attempts', 'bookmarks'], content: ['tests'] },
  resources: { records: ['bookmarks'], content: ['resources'] },
  mentor: { records: ['sessions'], content: ['mentors'] },
  doubts: { records: ['doubts'], content: [] },
  community: { records: ['community', 'safety'], content: ['guidelines'] },
  reports: { records: ['progress', 'test_attempts'], content: [] },
  career: { records: [], content: ['career'] },
  achievements: { records: ['progress', 'test_attempts', 'challenges'], content: ['challenges'] },
  notifications: { records: ['notifications'], content: ['announcements'] },
  support: { records: ['support', 'safety'], content: ['faqs', 'guidelines', 'support'] },
  settings: { records: ['settings'], content: [] },
}

function StudentModules({ page, profile, onThemeChange }) {
  const [records, setRecords] = useState({})
  const [content, setContent] = useState({})
  const [loading, setLoading] = useState(true)
  const [loadedPage, setLoadedPage] = useState('')
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [forms, setForms] = useState({})
  const [activeTest, setActiveTest] = useState(null)
  const [testAnswers, setTestAnswers] = useState([])
  const [testResult, setTestResult] = useState(null)
  const [testTimeLeft, setTestTimeLeft] = useState(null)
  const [testSubmitting, setTestSubmitting] = useState(false)
  const testSubmittedRef = useRef(false)
  const [resourceSearch, setResourceSearch] = useState('')
  const [supportCategory, setSupportCategory] = useState('Account')
  const [uploadMeta, setUploadMeta] = useState(null)
  const [uploading, setUploading] = useState(false)
  const uploadInputRef = useRef(null)

  const info = pageInfo[page]
  const modules = pageModules[page]
  const form = forms[page] || {}
  const profileName = profile.name || 'Student'
  const pageRecords = records
  const list = useMemo(() => Object.values(content).flat(), [content])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setRecords({})
    setContent({})
    const recordModules = [...new Set([...modules.records, 'settings'])]
    const requests = [
      ...recordModules.map(module => apiRequest(`/api/student/records/${module}`).then(result => ({ type: 'record', key: module, value: result.records }))),
      ...modules.content.map(module => apiRequest(`/api/student/content/${module}`).then(result => ({ type: 'content', key: module, value: result.items }))),
    ]
    Promise.all(requests)
      .then(results => {
        if (!active) return
        const nextRecords = {}
        const nextContent = {}
        results.forEach(result => {
          if (result.type === 'record') nextRecords[result.key] = result.value
          else nextContent[result.key] = result.value
        })
        setRecords(nextRecords)
        setContent(nextContent)
      })
      .catch(loadError => {
        if (!active) return
        setRecords({})
        setContent({})
        setError(loadError.message)
      })
      .finally(() => {
        if (!active) return
        setLoadedPage(page)
        setLoading(false)
      })
    return () => { active = false }
  }, [page, refreshKey])

  useEffect(() => {
    if (!Array.isArray(pageRecords.settings)) return
    const theme = pageRecords.settings[0]?.data?.theme
    onThemeChange(theme === 'dark' ? 'dark' : 'light')
  }, [pageRecords.settings, onThemeChange])

  useEffect(() => {
    if (!activeTest) return
    const duration = Number(activeTest.data.durationMinutes)
    if (!Number.isFinite(duration) || duration <= 0) {
      setTestTimeLeft(null)
      return
    }
    setTestTimeLeft(Math.floor(duration * 60))
  }, [activeTest])

  useEffect(() => {
    if (!activeTest || page !== 'tests' || testTimeLeft === null || testTimeLeft === 0 || testSubmitting) return
    const timer = window.setInterval(() => setTestTimeLeft(seconds => seconds === null || seconds <= 0 ? seconds : seconds - 1), 1000)
    return () => window.clearInterval(timer)
  }, [activeTest, page, testTimeLeft === null, testTimeLeft === 0, testSubmitting])

  async function createRecord(module, data) {
    setError('')
    try {
      await apiRequest(`/api/student/records/${module}`, { method: 'POST', body: JSON.stringify({ data }) })
      setRefreshKey(value => value + 1)
      return true
    } catch (saveError) {
      setError(saveError.message)
      return false
    }
  }

  async function updateRecord(module, id, data) {
    setError('')
    try {
      await apiRequest(`/api/student/records/${module}/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ data }) })
      setRefreshKey(value => value + 1)
      return true
    } catch (saveError) {
      setError(saveError.message)
      return false
    }
  }

  async function deleteRecord(module, id) {
    setError('')
    try {
      await apiRequest(`/api/student/records/${module}/${encodeURIComponent(id)}`, { method: 'DELETE' })
      setRefreshKey(value => value + 1)
    } catch (deleteError) {
      setError(deleteError.message)
    }
  }

  function updateForm(key, value) {
    setForms(current => ({ ...current, [page]: { ...(current[page] || {}), [key]: value } }))
  }

  function resetPageForm() {
    setForms(current => ({ ...current, [page]: {} }))
  }

  function submitProgress(event) {
    event.preventDefault()
    const subject = form.subject || 'Physics'
    const score = Number(form.score)
    const total = Number(form.total)
    if (!form.chapter?.trim() || !Number.isFinite(score) || !Number.isFinite(total) || total <= 0 || score < 0 || score > total) {
      setError('Enter a subject, topic, and a valid score no greater than the total.')
      return
    }
    createRecord('progress', { subject, chapter: form.chapter.trim(), score, total, minutes: Number(form.minutes) || 0, date: new Date().toISOString() })
      .then(saved => { if (saved) resetPageForm() })
  }

  function submitDoubt(event) {
    event.preventDefault()
    if (!form.question?.trim()) {
      setError('Write your question before submitting.')
      return
    }
    createRecord('doubts', {
      subject: form.subject || 'Other',
      chapter: form.chapter?.trim() || '',
      question: form.question.trim(),
      attachmentId: uploadMeta?.id || '',
      attachmentName: uploadMeta?.name || '',
      status: 'pending',
      response: '',
      createdAt: new Date().toISOString(),
    }).then(saved => { if (saved) { resetPageForm(); setUploadMeta(null) } })
  }

  async function uploadAttachment(file) {
    if (!file) return
    const supportedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
    if (!supportedTypes.includes(file.type) || file.size > 2 * 1024 * 1024) {
      setError('Choose a PDF, JPEG, PNG, or WebP file no larger than 2 MB.')
      return
    }
    setUploading(true)
    setError('')
    try {
      const reader = new FileReader()
      const base64 = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result).split(',')[1] || '')
        reader.onerror = () => reject(new Error('Could not read the selected file.'))
        reader.readAsDataURL(file)
      })
      const result = await apiRequest('/api/student/uploads', {
        method: 'POST',
        body: JSON.stringify({ name: file.name, mimeType: file.type, data: base64 }),
      })
      setUploadMeta(result.upload)
    } catch (uploadError) {
      setError(uploadError.message)
    } finally {
      setUploading(false)
    }
  }

  async function removeUpload() {
    if (!uploadMeta) return
    try {
      await apiRequest(`/api/student/uploads/${encodeURIComponent(uploadMeta.id)}`, { method: 'DELETE' })
      setUploadMeta(null)
    } catch (uploadError) {
      setError(uploadError.message)
    }
  }

  function submitSession(event) {
    event.preventDefault()
    if (!form.mentorId || !form.sessionDate || !form.topic?.trim()) {
      setError('Choose a mentor, a date, and a session topic.')
      return
    }
    const mentor = content.mentors?.find(item => item.id === form.mentorId)
    createRecord('sessions', {
      mentorId: form.mentorId,
      mentorName: mentor?.data.title || 'Mentor',
      date: form.sessionDate,
      topic: form.topic.trim(),
      status: 'requested',
      response: '',
      createdAt: new Date().toISOString(),
    }).then(saved => { if (saved) resetPageForm() })
  }

  function submitCommunityPost(event) {
    event.preventDefault()
    if (!form.post?.trim()) {
      setError('Write a post before publishing.')
      return
    }
    createRecord('community', { kind: 'post', subject: form.subject || 'General', text: form.post.trim(), createdAt: new Date().toISOString() })
      .then(saved => { if (saved) resetPageForm() })
  }

  function submitSupport(event) {
    event.preventDefault()
    if (!form.supportMessage?.trim()) {
      setError('Describe what you need help with.')
      return
    }
    createRecord('support', {
      category: supportCategory,
      subject: form.supportSubject?.trim() || supportCategory,
      message: form.supportMessage.trim(),
      status: 'open',
      response: '',
      createdAt: new Date().toISOString(),
    }).then(saved => { if (saved) resetPageForm() })
  }

  function saveSettings(event) {
    event.preventDefault()
    const data = {
      theme: form.theme || pageRecords.settings?.[0]?.data?.theme || 'light',
      language: form.language || pageRecords.settings?.[0]?.data?.language || 'English',
      profileVisibility: form.profileVisibility || pageRecords.settings?.[0]?.data?.profileVisibility || 'private',
    }
    const saved = pageRecords.settings?.[0]
    if (saved) updateRecord('settings', saved.id, data)
    else createRecord('settings', data)
  }

  async function finishTest() {
    if (!activeTest) return
    const questions = Array.isArray(activeTest.data.questions) ? activeTest.data.questions : []
    if (!questions.length) {
      setError('This test has no questions yet. Contact Nexora support.')
      testSubmittedRef.current = false
      setTestSubmitting(false)
      return
    }
    const correct = questions.reduce((count, question, index) => count + (Number(testAnswers[index]) === Number(question.answerIndex) ? 1 : 0), 0)
    const duration = Number(activeTest.data.durationMinutes) * 60
    const attempt = { testId: activeTest.id, title: activeTest.data.title, score: correct, total: questions.length, accuracy: Math.round((correct / questions.length) * 100), answers: testAnswers, timeTakenSeconds: Number.isFinite(duration) && duration > 0 && testTimeLeft !== null ? duration - testTimeLeft : null, completedAt: new Date().toISOString() }
    const saved = await createRecord('test_attempts', attempt)
    if (saved) {
      setTestResult({ attempt, questions })
      setActiveTest(null)
      setTestAnswers([])
      setTestTimeLeft(null)
    } else {
      testSubmittedRef.current = false
      setTestSubmitting(false)
      setTestTimeLeft(null)
    }
  }

  function submitTest(event) {
    event.preventDefault()
    if (testSubmittedRef.current) return
    testSubmittedRef.current = true
    setTestSubmitting(true)
    void finishTest()
  }

  useEffect(() => {
    if (page !== 'tests' || testTimeLeft !== 0 || !activeTest || testSubmittedRef.current) return
    testSubmittedRef.current = true
    setTestSubmitting(true)
    void finishTest()
  }, [page, testTimeLeft, activeTest, testAnswers])

  async function bookmark(item, kind) {
    const existing = (pageRecords.bookmarks || []).find(record => record.data.kind === kind && record.data.itemId === item.id)
    if (existing) {
      await deleteRecord('bookmarks', existing.id)
      return
    }
    await createRecord('bookmarks', { kind, itemId: item.id, title: item.data.title, createdAt: new Date().toISOString() })
  }

  function downloadReport() {
    const rows = [
      ['Type', 'Subject or test', 'Score', 'Total', 'Accuracy', 'Date'],
      ...(pageRecords.progress || []).map(record => ['Practice', record.data.subject, record.data.score, record.data.total, `${Math.round(record.data.score / record.data.total * 100)}%`, record.data.date]),
      ...(pageRecords.test_attempts || []).map(record => ['Mock test', record.data.title, record.data.score, record.data.total, `${record.data.accuracy}%`, record.data.completedAt]),
    ]
    const csv = rows.map(row => row.map(value => {
      const text = String(value ?? '')
      const safe = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text
      return `"${safe.replace(/"/g, '""')}"`
    }).join(',')).join('\r\n')
    const link = document.createElement('a')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    link.href = url
    link.download = 'nexora-performance-report.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function renderModule() {
    const progressRecords = pageRecords.progress || []
    const attempts = pageRecords.test_attempts || []
    const accuracyValues = [...progressRecords.map(record => record.data.score / record.data.total * 100), ...attempts.map(record => record.data.accuracy)].filter(Number.isFinite)
    const averageAccuracy = accuracyValues.length ? Math.round(accuracyValues.reduce((sum, score) => sum + score, 0) / accuracyValues.length) : 0

    if (page === 'progress') return <>
      <div className="student-metric-grid"><Metric label="Practice records" value={progressRecords.length}/><Metric label="Average accuracy" value={`${averageAccuracy}%`}/><Metric label="Topics tracked" value={new Set(progressRecords.map(record => record.data.chapter)).size}/></div>
      <form className="student-card student-module-form" onSubmit={submitProgress}>
        <h2>Record a practice session</h2><p>Log a result to build your subject and topic progress history.</p>
        <div className="student-form-grid two"><label>Subject<select value={form.subject || 'Physics'} onChange={event => updateForm('subject', event.target.value)}><option>Physics</option><option>Chemistry</option><option>Mathematics</option><option>Biology</option><option>Boards</option><option>Other</option></select></label><StudentInput label="Chapter / topic" value={form.chapter || ''} onChange={value => updateForm('chapter', value)} required/><StudentInput label="Correct / earned score" type="number" min="0" value={form.score || ''} onChange={value => updateForm('score', value)} required/><StudentInput label="Total questions / marks" type="number" min="1" value={form.total || ''} onChange={value => updateForm('total', value)} required/><StudentInput label="Time spent (minutes)" type="number" min="0" value={form.minutes || ''} onChange={value => updateForm('minutes', value)}/></div>
        <button className="student-primary-button" type="submit"><Plus size={16}/> Save progress</button>
      </form>
      <RecordList records={progressRecords} empty="No practice sessions recorded yet." render={record => <span>{record.data.subject} · {record.data.chapter} — {record.data.score}/{record.data.total} ({Math.round(record.data.score / record.data.total * 100)}%)</span>} onDelete={record => deleteRecord('progress', record.id)}/>
    </>

    if (page === 'tests') {
      const tests = content.tests || []
      if (testResult) return <section className="student-card student-test-result"><h2>{testResult.attempt.title}: {testResult.attempt.score}/{testResult.attempt.total}</h2><p>Accuracy: {testResult.attempt.accuracy}%</p>{testResult.questions.map((question, index) => <article key={index}><strong>{index + 1}. {question.prompt}</strong><p>Your answer: {question.options?.[testResult.attempt.answers[index]] || 'Not answered'}</p><p>Correct answer: {question.options?.[question.answerIndex] || 'Not set'}</p><small>{question.explanation || 'No explanation has been added yet.'}</small>{Number(testResult.attempt.answers[index]) !== Number(question.answerIndex) && <button className="student-secondary-button" type="button" onClick={() => bookmark({ id: `${testResult.attempt.testId}:${index}`, data: { title: question.prompt } }, 'question')}><Bookmark size={14}/> Bookmark difficult question</button>}</article>)}<button className="student-secondary-button" type="button" onClick={() => setTestResult(null)}>Back to tests</button></section>
      if (activeTest) return <form className="student-card student-test-form" onSubmit={submitTest}><div className="student-test-heading"><h2>{activeTest.data.title}</h2>{testTimeLeft !== null && <strong role="timer">{Math.floor(testTimeLeft / 60)}:{String(testTimeLeft % 60).padStart(2, '0')}</strong>}</div><p>{activeTest.data.description || activeTest.data.exam || 'Practice test'}</p>{(activeTest.data.questions || []).map((question, index) => <fieldset key={index}><legend>{index + 1}. {question.prompt}</legend>{(question.options || []).map((option, optionIndex) => <label key={optionIndex}><input type="radio" name={`question-${index}`} checked={Number(testAnswers[index]) === optionIndex} onChange={() => setTestAnswers(current => Object.assign([], current, { [index]: optionIndex }))}/>{option}</label>)}</fieldset>)}<button className="student-primary-button" type="submit" disabled={testSubmitting}>Submit test <Check size={16}/></button><button className="student-secondary-button" type="button" disabled={testSubmitting} onClick={() => { testSubmittedRef.current = false; setTestSubmitting(false); setActiveTest(null) }}>Exit test</button></form>
      return <><div className="student-card-list">{tests.map(test => {
        const attempt = attempts
          .filter(record => record.data.testId === test.id)
          .reduce((best, current) => {
            const accuracy = Number(current.data.accuracy)
            const bestAccuracy = Number(best?.data.accuracy)
            return !best || accuracy > bestAccuracy ? current : best
          }, null)
        return <article className="student-card student-module-card" key={test.id}><span className="student-card-icon lavender"><FileText size={18}/></span><h2>{test.data.title}</h2><p>{test.data.description || `${test.data.exam || 'Practice'}${test.data.subject ? ` · ${test.data.subject}` : ''}`}</p><small>{test.data.questions?.length || 0} questions{test.data.durationMinutes ? ` · ${test.data.durationMinutes} min` : ''}{attempt ? ` · Best saved score ${attempt.data.score}/${attempt.data.total}` : ''}</small><button className="student-primary-button" type="button" disabled={!test.data.questions?.length} onClick={() => { testSubmittedRef.current = false; setTestSubmitting(false); setTestResult(null); setTestTimeLeft(null); setActiveTest(test); setTestAnswers([]) }}>{test.data.questions?.length ? 'Start test' : 'Test not ready'} <ChevronRight size={15}/></button></article>
      })}</div><RecordList records={attempts} empty={tests.length ? 'Submit a test to see your results here.' : 'No tests have been published yet.'} render={record => <span>{record.data.title} — {record.data.score}/{record.data.total} ({record.data.accuracy}%)</span>} onDelete={record => deleteRecord('test_attempts', record.id)}/></>
    }

    if (page === 'resources') {
      const resources = (content.resources || []).filter(item => `${item.data.title} ${item.data.description} ${item.data.subject || ''} ${item.data.category || ''}`.toLowerCase().includes(resourceSearch.toLowerCase()))
      const saved = pageRecords.bookmarks || []
      const recent = saved.filter(record => record.data.kind === 'recent')
      return <><label className="student-search-field">Search resources<input value={resourceSearch} onChange={event => setResourceSearch(event.target.value)} placeholder="Search title, subject or chapter"/></label><div className="student-card-list">{resources.map(item => {
        const bookmarked = saved.some(record => record.data.kind === 'resource' && record.data.itemId === item.id)
        const resourceUrl = safeWebLink(item.data.url)
        return <article className="student-card student-module-card" key={item.id}><h2>{item.data.title}</h2><p>{item.data.description || item.data.subject || 'Study resource'}</p>{resourceUrl && <a className="student-inline-resource" href={resourceUrl} target="_blank" rel="noreferrer" onClick={() => createRecord('bookmarks', { kind: 'recent', itemId: item.id, title: item.data.title, openedAt: new Date().toISOString() })}>Open resource <ExternalLink size={14}/></a>}<button className="student-secondary-button" type="button" onClick={() => bookmark(item, 'resource')}><Bookmark size={15}/>{bookmarked ? 'Remove bookmark' : 'Bookmark'}</button></article>
      })}</div>{!resources.length && <EmptyState text="No matching resources are available yet."/>}<RecordList records={saved.filter(record => record.data.kind === 'resource')} empty="No bookmarked resources yet." render={record => <span><Bookmark size={14}/>{record.data.title}</span>} onDelete={record => deleteRecord('bookmarks', record.id)}/><RecordList records={recent} empty="No recently opened resources." render={record => <span>{record.data.title}</span>}/></>
    }

    if (page === 'mentor') return <>
      <div className="student-card-list">{(content.mentors || []).length ? content.mentors.map(mentor => <article className="student-card student-module-card" key={mentor.id}><h2>{mentor.data.title}</h2><p>{mentor.data.description || mentor.data.expertise || 'Nexora mentor'}</p>{mentor.data.qualifications && <p>{mentor.data.qualifications}</p>}{validEmail(mentor.data.contact) && <a href={`mailto:${mentor.data.contact}`}>Contact mentor</a>}</article>) : <article className="student-card student-module-card"><h2>No mentor assigned yet</h2><p>Your mentor will appear here once the Nexora team assigns one to you.</p></article>}</div>
      {content.mentors?.length > 0 && <form className="student-card student-module-form" onSubmit={submitSession}><h2>Request a mentorship session</h2><label>Assigned mentor<select value={form.mentorId || ''} onChange={event => updateForm('mentorId', event.target.value)} required><option value="">Select your mentor</option>{content.mentors.map(mentor => <option value={mentor.id} key={mentor.id}>{mentor.data.title}</option>)}</select></label><div className="student-form-grid two"><StudentInput label="Preferred date" type="date" min={new Date().toISOString().slice(0, 10)} value={form.sessionDate || ''} onChange={value => updateForm('sessionDate', value)} required/><StudentInput label="Session topic" value={form.topic || ''} onChange={value => updateForm('topic', value)} required/></div><button className="student-primary-button" type="submit">Request session <Send size={15}/></button></form>}
      <RecordList records={pageRecords.sessions || []} empty="You have no mentorship session requests." render={record => <span>{record.data.mentorName} · {record.data.date} · {record.data.topic} — {record.data.response || record.data.status}</span>} onDelete={record => deleteRecord('sessions', record.id)}/>
    </>

    if (page === 'doubts') return <>
      <form className="student-card student-module-form" onSubmit={submitDoubt}><h2>Submit an academic doubt</h2><div className="student-form-grid two"><label>Subject<select value={form.subject || 'Physics'} onChange={event => updateForm('subject', event.target.value)}><option>Physics</option><option>Chemistry</option><option>Mathematics</option><option>Biology</option><option>Boards</option><option>Other</option></select></label><StudentInput label="Chapter / topic" value={form.chapter || ''} onChange={value => updateForm('chapter', value)}/></div><label>Your question<textarea rows={4} maxLength={5000} value={form.question || ''} onChange={event => updateForm('question', event.target.value)} required/></label><label>Attach an image or PDF (maximum 2 MB)<input ref={uploadInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" disabled={uploading} onChange={event => { uploadAttachment(event.target.files?.[0]); event.target.value = '' }}/></label>{uploading && <p role="status">Uploading attachment…</p>}{uploadMeta && <div className="student-upload-preview"><span>{uploadMeta.name}</span><button type="button" className="student-secondary-button" onClick={removeUpload}>Remove file</button></div>}<button className="student-primary-button" type="submit" disabled={uploading}>Submit doubt <Send size={15}/></button></form>
      <RecordList records={pageRecords.doubts || []} empty="No doubts submitted yet." render={record => <div><strong>{record.data.subject}{record.data.chapter ? ` · ${record.data.chapter}` : ''} — {record.data.status}</strong><p>{record.data.question}</p>{record.data.response && <p className="student-module-response">Response: {record.data.response}</p>}{record.data.attachmentId && <a href={`/api/student/uploads/${encodeURIComponent(record.data.attachmentId)}`}>Download attached file: {record.data.attachmentName || 'attachment'}</a>}</div>} onDelete={record => deleteRecord('doubts', record.id)}/>
    </>

    if (page === 'community') {
      const posts = pageRecords.community || []
      const visiblePosts = posts.filter(record => record.data.kind === 'post')
      return <><div className="student-community-guidelines">{(content.guidelines || []).map(item => <p key={item.id}><ShieldCheck size={15}/>{item.data.title}: {item.data.description}</p>)}</div><form className="student-card student-module-form" onSubmit={submitCommunityPost}><h2>Ask the student community</h2><div className="student-form-grid two"><label>Subject room<select value={form.subject || 'General'} onChange={event => updateForm('subject', event.target.value)}><option>General</option><option>Physics</option><option>Chemistry</option><option>Mathematics</option><option>Biology</option><option>Boards</option></select></label><label>Your question / post<textarea rows={3} value={form.post || ''} onChange={event => updateForm('post', event.target.value)} required/></label></div><button className="student-primary-button" type="submit">Publish post <Send size={15}/></button></form><div className="student-card-list">{visiblePosts.map(post => {
        const replies = posts.filter(reply => reply.data.kind === 'reply' && reply.data.postId === post.id)
        const likes = posts.filter(like => like.data.kind === 'like' && like.data.postId === post.id)
        const myLike = likes.find(like => like.isMine)
        return <article className="student-card student-module-card" key={post.id}><small>{post.author || profileName} · {post.data.subject}</small><p>{post.data.text}</p><div className="student-module-actions"><button type="button" className="student-secondary-button" onClick={() => myLike ? deleteRecord('community', myLike.id) : createRecord('community', { kind: 'like', postId: post.id })}>{myLike ? 'Unlike' : 'Like'} ({likes.length})</button><button type="button" className="student-secondary-button" onClick={() => { const text = window.prompt('Write a reply'); if (text?.trim()) createRecord('community', { kind: 'reply', postId: post.id, text: text.trim() }) }}>Reply</button><button type="button" className="student-secondary-button" onClick={() => createRecord('safety', { type: 'community-report', recordId: post.id, reason: 'Inappropriate content', createdAt: new Date().toISOString() })}>Report</button>{post.isMine && <button type="button" className="student-secondary-button" onClick={() => deleteRecord('community', post.id)}>Delete post</button>}</div>{replies.map(reply => <p className="student-community-reply" key={reply.id}><strong>{reply.author || 'Student'}:</strong> {reply.data.text}</p>)}</article>
      })}</div>{!visiblePosts.length && <EmptyState text="No community posts yet. Start a respectful discussion."/>}</>
    }

    if (page === 'reports') return <><div className="student-metric-grid"><Metric label="Records analysed" value={accuracyValues.length}/><Metric label="Average accuracy" value={`${averageAccuracy}%`}/><Metric label="Practice topics" value={new Set(progressRecords.map(record => record.data.chapter)).size}/></div><article className="student-card student-report-card"><h2>Performance summary</h2><p>This report uses the practice records and mock-test results saved to your account.</p><div className="student-progress-track"><span style={{ width: `${averageAccuracy}%` }}/></div><strong>{averageAccuracy}% average recorded accuracy</strong><button className="student-primary-button" type="button" onClick={downloadReport}><ArrowDownToLine size={16}/> Download CSV report</button><button className="student-secondary-button" type="button" onClick={() => window.print()}>Print report</button></article><RecordList records={[...progressRecords, ...attempts]} empty="Save practice or mock-test results to generate your report." render={record => <span>{record.data.title || `${record.data.subject} · ${record.data.chapter}`} — {record.data.score}/{record.data.total}</span>}/></>

    if (page === 'career') return <div className="student-card-list">{(content.career || []).map(item => <article className="student-card student-module-card" key={item.id}><h2>{item.data.title}</h2><p>{item.data.description}</p>{safeWebLink(item.data.url) && <a href={safeWebLink(item.data.url)} target="_blank" rel="noreferrer">Read guidance <ExternalLink size={14}/></a>}</article>)}{!list.length && <EmptyState text="Career guidance will appear here when Nexora publishes it."/>}</div>

    if (page === 'achievements') {
      const completed = (pageRecords.progress || []).length + (pageRecords.test_attempts || []).length
      const recordedDates = new Set([...progressRecords.map(record => record.data.date?.slice(0, 10)), ...attempts.map(record => record.data.completedAt?.slice(0, 10))].filter(Boolean))
      const today = new Date()
      let streak = 0
      for (let offset = 0; offset < 365; offset += 1) {
        const day = new Date(today)
        day.setDate(day.getDate() - offset)
        const dayKey = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`
        if (!recordedDates.has(dayKey)) break
        streak += 1
      }
      const badges = [
        ['First step', completed >= 1, 'Save your first practice or test result.'],
        ['Consistent learner', (pageRecords.progress || []).length >= 5, 'Record five practice sessions.'],
        ['Test ready', attempts.length >= 3, 'Complete three mock tests.'],
      ]
      return <><div className="student-metric-grid"><Metric label="Learning milestones" value={completed}/><Metric label="Practice sessions" value={(pageRecords.progress || []).length}/><Metric label="Study streak" value={`${streak} days`}/></div><div className="student-card-list">{badges.map(([title, achieved, description]) => <article className="student-card student-module-card" key={title}><span className="student-card-icon mint"><Check size={18}/></span><h2>{title}</h2><p>{description}</p><span className="student-coming-label">{achieved ? 'ACHIEVED' : 'IN PROGRESS'}</span></article>)}{(content.challenges || []).map(item => {
        const joined = (pageRecords.challenges || []).find(record => record.data.challengeId === item.id)
        return <article className="student-card student-module-card" key={item.id}><h2>{item.data.title}</h2><p>{item.data.description}</p><span className="student-coming-label">{joined?.data.status === 'completed' ? 'COMPLETED' : joined ? 'JOINED' : 'CHALLENGE'}</span>{!joined ? <button className="student-primary-button" type="button" onClick={() => createRecord('challenges', { challengeId: item.id, title: item.data.title, status: 'joined', joinedAt: new Date().toISOString() })}>Join challenge</button> : joined.data.status !== 'completed' && <button className="student-secondary-button" type="button" onClick={() => updateRecord('challenges', joined.id, { ...joined.data, status: 'completed', completedAt: new Date().toISOString() })}>Mark challenge complete</button>}</article>
      })}</div>{!completed && !content.challenges?.length && <EmptyState text="Complete study tasks or record practice to start earning learning milestones."/>}</>
    }

    if (page === 'notifications') {
      const announcements = content.announcements || []
      const readIds = new Set((pageRecords.notifications || []).map(record => record.data.announcementId))
      return <><div className="student-card-list">{announcements.map(item => <article className="student-card student-module-card" key={item.id}><small>{item.data.date || 'Nexora announcement'}</small><h2>{item.data.title}</h2><p>{item.data.description}</p>{!readIds.has(item.id) && <button className="student-secondary-button" type="button" onClick={() => createRecord('notifications', { announcementId: item.id, readAt: new Date().toISOString() })}>Mark as read</button>}</article>)}</div>{!announcements.length && <EmptyState text="No announcements yet."/>}</>
    }

    if (page === 'support') return <>
      <div className="student-card-list">{(content.faqs || []).map(item => <article className="student-card student-module-card" key={item.id}><h2>{item.data.title}</h2><p>{item.data.description}</p></article>)}{(content.support || []).map(item => <article className="student-card student-module-card" key={item.id}><h2>{item.data.title}</h2><p>{item.data.description}</p>{validEmail(item.data.email) && <a href={`mailto:${item.data.email}`}>Email support</a>}</article>)}</div>
      <form className="student-card student-module-form" onSubmit={submitSupport}><h2>Submit a support request</h2><label>Request type<select value={supportCategory} onChange={event => setSupportCategory(event.target.value)}><option>Account</option><option>Account deletion</option><option>Technical issue</option><option>Mentorship</option><option>Payment</option><option>Safety complaint</option></select></label><StudentInput label="Subject" value={form.supportSubject || ''} onChange={value => updateForm('supportSubject', value)} required/><label>Details<textarea rows={4} value={form.supportMessage || ''} onChange={event => updateForm('supportMessage', event.target.value)} required/></label><button className="student-primary-button" type="submit">Create support ticket <Send size={15}/></button></form>
      <RecordList records={pageRecords.support || []} empty="No support requests yet." render={record => <span>{record.data.subject} — {record.data.status}{record.data.response ? ` · ${record.data.response}` : ''}</span>}/>
    </>

    if (page === 'settings') {
      const saved = pageRecords.settings?.[0]?.data || {}
      return <form className="student-card student-module-form" onSubmit={saveSettings}><h2>Personal preferences</h2><label>Theme<select value={form.theme || saved.theme || 'light'} onChange={event => updateForm('theme', event.target.value)}><option value="light">Light</option><option value="dark">Dark</option></select></label><label>Preferred language for support<select value={form.language || saved.language || profile.language || 'English'} onChange={event => updateForm('language', event.target.value)}><option>English</option><option>Hindi</option><option>Marathi</option><option>Other</option></select></label><label>Profile visibility<select value={form.profileVisibility || saved.profileVisibility || 'private'} onChange={event => updateForm('profileVisibility', event.target.value)}><option value="private">Private</option><option value="community">Show my display name in community</option></select></label><p>Account deletion requests can be submitted through Help &amp; support.</p><button className="student-primary-button" type="submit"><Check size={16}/> Save preferences</button></form>
    }
    return null
  }

  return <section className="student-page-section student-module-page">
    <div className="student-page-heading"><div><span className="student-eyebrow">NEXORA STUDENT SPACE</span><h1>{info[0]}</h1><p>{info[1]}</p></div><button className="student-secondary-button" type="button" onClick={() => setRefreshKey(value => value + 1)}><Clock3 size={15}/> Refresh</button></div>
    {error && <p className="student-storage-error" role="alert">{error}</p>}
    {loading || loadedPage !== page ? <div className="student-card"><p>Loading your saved information…</p></div> : renderModule()}
  </section>
}

function StudentInput({ label, value, onChange, type = 'text', ...props }) {
  const id = `module-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  return <label className="student-field" htmlFor={id}>{label}<input id={id} type={type} value={value || ''} onChange={event => onChange(event.target.value)} {...props}/></label>
}

function safeWebLink(value) {
  if (typeof value !== 'string') return ''
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
}

function validEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function Metric({ label, value }) {
  return <article className="student-card student-metric"><span>{label}</span><strong>{value}</strong></article>
}

function EmptyState({ text }) {
  return <div className="student-card student-empty-state"><strong>{text}</strong></div>
}

function RecordList({ records, empty, render, onDelete }) {
  return <section className="student-card student-record-list"><h2>Saved records</h2>{records.length ? records.map(record => <div className="student-record-row" key={record.id}><div>{render(record)}{record.createdAt && <small>{new Date(record.createdAt).toLocaleString()}</small>}</div>{onDelete && <button type="button" className="student-record-delete" onClick={() => onDelete(record)} aria-label="Delete saved record"><Trash2 size={15}/></button>}</div>) : <p>{empty}</p>}</section>
}

export default StudentModules
