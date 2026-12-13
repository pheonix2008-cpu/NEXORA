import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from './api'
import StudentModules from './StudentModules'
import NexoraAI from './NexoraAI'
import NexoraMascot from './NexoraMascot'
import {
  ArrowLeft,
  Bell,
  BookOpen,
  BrainCircuit,
  CalendarDays,
  Check,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Clock3,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  MessageCircle,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  UserRound,
  Users,
  X,
} from 'lucide-react'

const initialProfile = {
  name: '',
  email: '',
  mobile: '',
  whatsapp: '',
  dateOfBirth: '',
  gender: '',
  state: '',
  city: '',
  school: '',
  classLevel: '',
  board: '',
  language: '',
  exam: '',
  targetScore: '',
}

const navigation = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, available: true },
  { id: 'profile', label: 'My profile', icon: UserRound, available: true },
  { id: 'assistant', label: 'AI study assistant', icon: BrainCircuit, available: true },
  { id: 'planner', label: 'Study planner', icon: CalendarDays, available: true },
  { id: 'progress', label: 'Academic progress', icon: TrendingUp, available: true },
  { id: 'tests', label: 'Mock tests', icon: ClipboardList, available: true },
  { id: 'resources', label: 'Learning resources', icon: BookOpen, available: true },
  { id: 'mentor', label: 'My mentor', icon: GraduationCap, available: true },
  { id: 'doubts', label: 'Doubt support', icon: MessageCircle, available: true },
  { id: 'community', label: 'Community', icon: Users, available: true },
  { id: 'reports', label: 'Performance reports', icon: FileText, available: true },
  { id: 'career', label: 'Career guidance', icon: Target, available: true },
  { id: 'achievements', label: 'Achievements', icon: Sparkles, available: true },
  { id: 'notifications', label: 'Notifications', icon: Bell, available: true },
  { id: 'support', label: 'Help & support', icon: CircleHelp, available: true },
  { id: 'settings', label: 'Settings', icon: LockKeyhole, available: true },
]

const motivationalMessages = [
  'Small, focused steps add up. Choose one priority and begin.',
  'Consistency beats intensity. Show up for the next study session.',
  'Progress is built one question, one concept, and one day at a time.',
  'You do not need a perfect plan—just a clear next step.',
  'Every doubt you resolve makes the next challenge easier.',
  'Take a short break, then return to the topic that matters most.',
  'Your effort today is an investment in tomorrow’s confidence.',
]

function academicYear() {
  const now = new Date()
  const startYear = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1
  return `${startYear}–${String(startYear + 1).slice(-2)}`
}

function localDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function profileCompletion(profile) {
  const fields = ['name', 'email', 'mobile', 'state', 'city', 'school', 'classLevel', 'board', 'language', 'exam', 'targetScore']
  const completed = fields.filter(field => String(profile[field] || '').trim()).length
  return Math.round((completed / fields.length) * 100)
}

function StudentDashboard({ onClose }) {
  const [unlocked, setUnlocked] = useState(false)
  const [email, setEmail] = useState('')
  const [accessCode, setAccessCode] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [studentEmail, setStudentEmail] = useState('')
  const [loginError, setLoginError] = useState('')
  const [activePage, setActivePage] = useState('overview')
  const [mascotQuestion, setMascotQuestion] = useState('')
  const [profile, setProfile] = useState(initialProfile)
  const [tasks, setTasks] = useState([])
  const [profileDraft, setProfileDraft] = useState(profile)
  const [profileEditing, setProfileEditing] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [studentTheme, setStudentTheme] = useState('light')
  const [announcements, setAnnouncements] = useState([])
  const [announcementError, setAnnouncementError] = useState('')
  const [taskTitle, setTaskTitle] = useState('')
  const [taskSubject, setTaskSubject] = useState('Physics')
  const [taskDate, setTaskDate] = useState('')
  const [taskError, setTaskError] = useState('')
  const [storageError, setStorageError] = useState('')

  const completion = profileCompletion(profile)
  const today = localDateString()
  const todayTasks = useMemo(() => tasks.filter(task => task.dueDate === today), [tasks, today])
  const upcomingTasks = useMemo(() => tasks
    .filter(task => !task.done && (!task.dueDate || task.dueDate >= today))
    .sort((a, b) => (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31'))
    .slice(0, 5), [tasks, today])
  const todayCompleted = todayTasks.filter(task => task.done).length
  const dailyProgress = todayTasks.length ? Math.round((todayCompleted / todayTasks.length) * 100) : 0
  const dayIndex = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000)
  const message = motivationalMessages[dayIndex % motivationalMessages.length]

  useEffect(() => {
    document.documentElement.dataset.theme = unlocked && studentTheme === 'dark' ? 'dark' : 'light'
  }, [unlocked, studentTheme])

  useEffect(() => () => { document.documentElement.dataset.theme = 'light' }, [])

  useEffect(() => {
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
  }, [unlocked])

  useEffect(() => {
    if (!unlocked) return
    let active = true
    setAnnouncementError('')
    apiRequest('/api/student/content/announcements')
      .then(result => { if (active) setAnnouncements(result.items) })
      .catch(error => { if (active) setAnnouncementError(error.message) })
    return () => { active = false }
  }, [unlocked])

  async function unlock(event) {
    event.preventDefault()
    setLoginError('')
    setStorageError('')
    setAuthLoading(true)
    try {
      const result = await apiRequest('/api/student/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase(), accessCode: accessCode.trim() }),
      })
      setStudentEmail(result.profile.email)
      setProfile(result.profile)
      setProfileDraft(result.profile)
      setTasks(result.tasks)
      setStudentTheme(result.settings?.theme === 'dark' ? 'dark' : 'light')
      setEmail('')
      setAccessCode('')
      setUnlocked(true)
    } catch (error) {
      setLoginError(error.message)
    } finally {
      setAuthLoading(false)
    }
  }

  async function logout() {
    setLoginError('')
    try {
      await apiRequest('/api/student/auth/logout', { method: 'POST' })
    } catch (error) {
      if (error.status !== 401) {
        setStorageError(`Sign-out request failed: ${error.message}`)
        return
      }
      setLoginError('Your sign-in session has expired. Sign in again to continue.')
    }
    setUnlocked(false)
    setStudentEmail('')
    setEmail('')
    setAccessCode('')
    setProfile(initialProfile)
    setProfileDraft(initialProfile)
    setTasks([])
    setTaskTitle('')
    setTaskSubject('Physics')
    setTaskDate('')
    setTaskError('')
    setProfileMessage('')
    setAnnouncements([])
    setAnnouncementError('')
    setStorageError('')
    setStudentTheme('light')
    setActivePage('overview')
    setProfileEditing(false)
  }

  async function saveProfile(event) {
    event.preventDefault()
    setStorageError('')
    try {
      const result = await apiRequest('/api/student/profile', {
        method: 'PUT',
        body: JSON.stringify(profileDraft),
      })
      setProfile(result.profile)
      setProfileDraft(result.profile)
      setProfileEditing(false)
      setProfileMessage('Profile saved.')
    } catch (error) {
      setStorageError(error.message)
    }
  }

  async function addTask(event) {
    event.preventDefault()
    const title = taskTitle.trim()
    if (!title) {
      setTaskError('Enter a task before adding it.')
      return
    }
    setStorageError('')
    try {
      const result = await apiRequest('/api/student/tasks', {
        method: 'POST',
        body: JSON.stringify({ title, subject: taskSubject, dueDate: taskDate }),
      })
      setTasks(current => [result.task, ...current])
      setTaskTitle('')
      setTaskDate('')
      setTaskError('')
    } catch (error) {
      setStorageError(error.message)
    }
  }

  async function updateTask(id, changes) {
    setStorageError('')
    try {
      await apiRequest(`/api/student/tasks/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(changes),
      })
      setTasks(current => current.map(task => task.id === id ? { ...task, ...changes } : task))
    } catch (error) {
      setStorageError(error.message)
    }
  }

  async function removeTask(id) {
    setStorageError('')
    try {
      await apiRequest(`/api/student/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' })
      setTasks(current => current.filter(task => task.id !== id))
    } catch (error) {
      setStorageError(error.message)
    }
  }

  async function closeDashboard() {
    if (unlocked) {
      try {
        await apiRequest('/api/student/auth/logout', { method: 'POST' })
      } catch (error) {
        if (error.status !== 401) {
          setStorageError(`Sign-out request failed: ${error.message}`)
          return
        }
      }
    }
    setEmail('')
    setAccessCode('')
    setLoginError('')
    setStorageError('')
    onClose()
  }

  if (!unlocked) {
    return <div className="student-dashboard-overlay">
      <section className="student-access-card" role="dialog" aria-modal="true" aria-labelledby="student-access-title">
        <button className="student-close-button" type="button" onClick={closeDashboard} aria-label="Return to Nexora"><X size={20}/></button>
        <a className="student-brand" href="/" onClick={event => { event.preventDefault(); closeDashboard() }} aria-label="Nexora home"><img className="student-brand-logo" src="/nexora-logo.png?v=2" alt="Nexora logo: Learn, Prepare, Achieve"/></a>
        <div className="student-access-icon"><GraduationCap size={27}/></div>
        <span className="student-eyebrow">YOUR ACADEMIC COMMAND CENTRE</span>
        <h1 id="student-access-title">Student access</h1>
        <p>Sign in with the email address from your enquiry and the student access code.</p>
        <form className="student-access-form" onSubmit={unlock}>
          <label htmlFor="student-login-email">Enquiry email</label>
          <input id="student-login-email" type="email" autoComplete="off" value={email} onChange={event => { setEmail(event.target.value); setLoginError('') }} placeholder="The email used in your enquiry" required autoFocus/>
          <label htmlFor="student-access-code">Student access code</label>
          <input id="student-access-code" type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="off" value={accessCode} onChange={event => { setAccessCode(event.target.value); setLoginError('') }} placeholder="Enter 4-digit access code" required/>
          {loginError && <span className="student-form-error" role="alert">{loginError}</span>}
          <button type="submit" disabled={authLoading}>{authLoading ? 'Signing in…' : 'Open my dashboard'} <ChevronRight size={17}/></button>
        </form>
        <div className="student-demo-notice"><ShieldCheck size={17}/><span>The permanent student access code remains active until it is changed in the server settings. Sign-out or server restart does not change the code.</span></div>
        <button type="button" className="student-back-link" onClick={closeDashboard}><ArrowLeft size={15}/> Back to Nexora</button>
      </section>
      <NexoraMascot context="student-entry" onAction={closeDashboard}/>
    </div>
  }

  const activeItem = navigation.find(item => item.id === activePage)

  return <div className="student-dashboard-overlay">
    <div className="student-dashboard">
      <aside className="student-sidebar">
        <a className="student-brand" href="/" onClick={event => { event.preventDefault(); closeDashboard() }} aria-label="Nexora home"><img className="student-brand-logo" src="/nexora-logo.png?v=2" alt="Nexora logo: Learn, Prepare, Achieve"/></a>
        <div className="student-nav-caption">STUDENT SPACE</div>
        <nav className="student-nav" aria-label="Student dashboard">
          {navigation.map(({ id, label, icon: Icon, available }) => <button key={id} type="button" className={activePage === id ? 'active' : ''} onClick={() => setActivePage(id)}>
            <Icon size={17}/><span>{label}</span>{!available && <small>SOON</small>}
          </button>)}
        </nav>
        <div className="student-sidebar-bottom"><div className="student-safety-note"><ShieldCheck size={17}/><span>Your profile and tasks are tied to your verified account.</span></div><button type="button" onClick={closeDashboard}><ArrowLeft size={16}/> Return to website</button></div>
      </aside>

      <div className="student-main">
        <header className="student-topbar">
          <div className="student-breadcrumb">Student portal <span>/</span> {activeItem?.label}</div>
          <div className="student-topbar-actions"><span className="student-year"><CalendarDays size={15}/> Academic year {academicYear()}</span><span className="student-signed-in-email">{studentEmail}</span><button type="button" onClick={logout} aria-label="Log out"><LogOut size={17}/> <span>Log out</span></button></div>
        </header>
        {storageError && <p className="student-storage-error" role="alert">{storageError}</p>}

        <main className="student-content">
          {activePage === 'overview' && <section>
            <div className="student-welcome">
              <div><span className="student-eyebrow">YOUR NEXT STEP STARTS HERE</span><h1>{profile.name ? `Welcome back, ${profile.name.split(' ')[0]}.` : 'Welcome to your dashboard.'}</h1><p>{message}</p></div>
              <div className="student-date"><span>TODAY</span><strong>{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</strong></div>
            </div>

            <div className="student-metric-grid">
              <article><span className="student-metric-icon mint"><Target size={18}/></span><div><strong data-motion-counter>{completion}%</strong><span>Profile complete</span></div><small>Keep your details current</small></article>
              <article><span className="student-metric-icon violet"><ClipboardList size={18}/></span><div><strong data-motion-counter>{tasks.filter(task => !task.done).length}</strong><span>Tasks in motion</span></div><small>{tasks.filter(task => task.done).length} completed overall</small></article>
              <article><span className="student-metric-icon amber"><TrendingUp size={18}/></span><div><strong data-motion-counter>{dailyProgress}%</strong><span>Today’s momentum</span></div><small>{todayCompleted} of {todayTasks.length} tasks done</small></article>
              <article><span className="student-metric-icon blue"><GraduationCap size={18}/></span><div><strong>{profile.exam || 'Set goal'}</strong><span>Target pathway</span></div><small>{profile.targetScore || 'Add your target score'}</small></article>
            </div>

            <div className="student-overview-grid">
              <article className="student-card student-profile-card">
                <div className="student-card-heading"><div><span className="student-card-icon"><UserRound size={18}/></span><div><h2>Student profile</h2><p>Your academic snapshot</p></div></div><button type="button" onClick={() => { setActivePage('profile'); setProfileDraft(profile); setProfileMessage('') }}>Edit profile <ChevronRight size={15}/></button></div>
                <div className="student-profile-summary"><div className="student-avatar">{profile.name ? profile.name.trim().charAt(0).toUpperCase() : <UserRound size={22}/>}</div><div><strong>{profile.name || 'Add your name'}</strong><span>{profile.classLevel || 'Class not set'}{profile.school ? ` · ${profile.school}` : ''}</span></div></div>
                <div className="student-completion"><div><span>Profile completion</span><strong>{completion}%</strong></div><div className="student-progress-track"><span style={{ width: `${completion}%` }}/></div></div>
                <div className="student-profile-facts"><span><small>STUDENT ID</small>Not assigned</span><span><small>ENROLLMENT ID</small>Not enrolled</span><span><small>TARGET EXAM</small>{profile.exam || 'Not set'}</span><span><small>TARGET SCORE</small>{profile.targetScore || 'Not set'}</span></div>
              </article>

              <article className="student-card student-progress-card">
                <div className="student-card-heading"><div><span className="student-card-icon mint"><Target size={18}/></span><div><h2>Today’s study progress</h2><p>Based on your tasks due today</p></div></div></div>
                <div className="student-progress-number"><strong>{dailyProgress}<small>%</small></strong><span>{todayCompleted} of {todayTasks.length} tasks complete</span></div>
                <div className="student-progress-track large"><span style={{ width: `${dailyProgress}%` }}/></div>
                <button className="student-inline-link" type="button" onClick={() => setActivePage('planner')}>Open study planner <ChevronRight size={15}/></button>
              </article>

              <article className="student-card student-schedule-card">
                <div className="student-card-heading"><div><span className="student-card-icon lavender"><Clock3 size={18}/></span><div><h2>Today’s schedule</h2><p>{todayTasks.length ? `${todayTasks.length} planned ${todayTasks.length === 1 ? 'task' : 'tasks'}` : 'A clear space to plan your day'}</p></div></div><button type="button" onClick={() => setActivePage('planner')}>Open planner <ChevronRight size={15}/></button></div>
                {todayTasks.length ? <div className="student-task-list compact">{todayTasks.map(task => <TaskRow key={task.id} task={task} onToggle={() => updateTask(task.id, { done: !task.done })} onDelete={() => removeTask(task.id)}/>)}</div> : <div className="student-empty-inline"><span className="student-empty-icon"><CalendarDays size={19}/></span><span>Add a task for today to see it here.</span><button type="button" onClick={() => setActivePage('planner')}>Plan today</button></div>}
              </article>

              <article className="student-card student-upcoming-card">
                <div className="student-card-heading"><div><span className="student-card-icon peach"><Bell size={18}/></span><div><h2>Upcoming tasks</h2><p>Keep your next steps in sight</p></div></div><button type="button" onClick={() => setActivePage('planner')}>View all <ChevronRight size={15}/></button></div>
                {upcomingTasks.length ? <div className="student-upcoming-list">{upcomingTasks.map(task => <div key={task.id}><span className="student-task-dot"/><span><strong>{task.title}</strong><small>{task.subject} · {task.dueDate ? new Date(`${task.dueDate}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'No deadline'}</small></span></div>)}</div> : <div className="student-empty-inline"><span className="student-empty-icon"><Check size={19}/></span><span>No upcoming tasks. Add one when you’re ready.</span><button type="button" onClick={() => setActivePage('planner')}>Add task</button></div>}
              </article>
            </div>

            <div className="student-lower-grid">
              <article className="student-card student-focus-card"><span className="student-card-icon mint"><Sparkles size={18}/></span><div><span className="student-eyebrow">A GENTLE REMINDER</span><h2>Focus on one useful next step.</h2><p>Your study plan is personal. Add a task in the planner, then use your progress to decide what needs attention next.</p><button type="button" onClick={() => setActivePage('planner')}>Plan a study session <ChevronRight size={15}/></button></div></article>
              <article className="student-card student-announcement-card"><span className="student-card-icon lavender"><Bell size={18}/></span><div><h2>Announcements</h2>{announcementError ? <p role="alert">{announcementError}</p> : announcements.length ? <><p><strong>{announcements[0].data.title}</strong><br/>{announcements[0].data.description}</p><button type="button" onClick={() => setActivePage('notifications')}>View all announcements <ChevronRight size={14}/></button></> : <p>No new announcements.</p>}</div></article>
            </div>
          </section>}

          {activePage === 'profile' && <section className="student-page-section">
            <div className="student-page-heading"><div><span className="student-eyebrow">YOUR DETAILS</span><h1>My profile</h1><p>Keep your academic and contact details up to date. Changes are saved to your server-side student account.</p></div>{!profileEditing && <button className="student-primary-button" type="button" onClick={() => { setProfileDraft(profile); setProfileMessage(''); setProfileEditing(true) }}>Edit profile</button>}</div>
            {!profileEditing ? <div className="student-card student-profile-view">
              <div className="student-profile-summary large"><div className="student-avatar">{profile.name ? profile.name.trim().charAt(0).toUpperCase() : <UserRound size={22}/>}</div><div><strong>{profile.name || 'Student name not added'}</strong><span>{profile.email || 'Email not added'}</span></div></div>
              <div className="student-profile-facts expanded">{[
                ['Mobile number', profile.mobile], ['WhatsApp number', profile.whatsapp], ['Date of birth', profile.dateOfBirth], ['Gender', profile.gender], ['State', profile.state], ['City', profile.city], ['School / junior college', profile.school], ['Current class', profile.classLevel], ['Board', profile.board], ['Preferred language', profile.language], ['Target examination', profile.exam], ['Target score / percentile', profile.targetScore],
              ].map(([label, value]) => <span key={label}><small>{label}</small>{value || 'Not provided'}</span>)}</div>
              {profileMessage && <p className="student-success-message" role="status">{profileMessage}</p>}
            </div> : <form className="student-card student-profile-form" onSubmit={saveProfile}>
              <div className="student-form-grid">
                <StudentField label="Full name" value={profileDraft.name} onChange={value => setProfileDraft({ ...profileDraft, name: value })} autoComplete="name"/>
                <StudentField label="Email address" type="email" value={profileDraft.email} onChange={value => setProfileDraft({ ...profileDraft, email: value })} autoComplete="email" readOnly/>
                <StudentField label="Mobile number" type="tel" value={profileDraft.mobile} onChange={value => setProfileDraft({ ...profileDraft, mobile: value })} autoComplete="tel"/>
                <StudentField label="WhatsApp number" type="tel" value={profileDraft.whatsapp} onChange={value => setProfileDraft({ ...profileDraft, whatsapp: value })}/>
                <StudentField label="Date of birth" type="date" value={profileDraft.dateOfBirth} onChange={value => setProfileDraft({ ...profileDraft, dateOfBirth: value })}/>
                <StudentSelect label="Gender (optional)" value={profileDraft.gender} onChange={value => setProfileDraft({ ...profileDraft, gender: value })} options={['Prefer not to say', 'Female', 'Male', 'Non-binary', 'Self-describe']}/>
                <StudentField label="State" value={profileDraft.state} onChange={value => setProfileDraft({ ...profileDraft, state: value })} autoComplete="address-level1"/>
                <StudentField label="City / district" value={profileDraft.city} onChange={value => setProfileDraft({ ...profileDraft, city: value })} autoComplete="address-level2"/>
                <StudentField label="School / junior college" value={profileDraft.school} onChange={value => setProfileDraft({ ...profileDraft, school: value })}/>
                <StudentSelect label="Current class" value={profileDraft.classLevel} onChange={value => setProfileDraft({ ...profileDraft, classLevel: value })} options={['Class 11', 'Class 12', '12th passed', 'Dropper']}/>
                <StudentSelect label="Board" value={profileDraft.board} onChange={value => setProfileDraft({ ...profileDraft, board: value })} options={['State Board', 'CBSE', 'Other']}/>
                <StudentSelect label="Preferred language" value={profileDraft.language} onChange={value => setProfileDraft({ ...profileDraft, language: value })} options={['English', 'Hindi', 'Marathi', 'Other']}/>
                <StudentSelect label="Target examination" value={profileDraft.exam} onChange={value => setProfileDraft({ ...profileDraft, exam: value })} options={['NEET', 'MHT-CET', 'JEE', 'Boards', 'Not sure yet']}/>
                <StudentField label="Target score / percentile" value={profileDraft.targetScore} onChange={value => setProfileDraft({ ...profileDraft, targetScore: value })} placeholder="e.g. 95 percentile"/>
              </div>
              <div className="student-form-actions"><button type="button" className="student-secondary-button" onClick={() => { setProfileDraft(profile); setProfileEditing(false) }}>Cancel</button><button type="submit" className="student-primary-button"><Check size={16}/> Save profile</button></div>
            </form>}
            <p className="student-local-data-note"><ShieldCheck size={16}/> Profile details are stored on the Nexora server and associated with this verified enquiry email.</p>
          </section>}

          {activePage === 'planner' && <section className="student-page-section">
            <div className="student-page-heading"><div><span className="student-eyebrow">MAKE THE NEXT STEP CLEAR</span><h1>Study planner</h1><p>Add and track your study tasks. Changes are saved to your server-side account and restored after you sign in again.</p></div><span className="student-year"><CalendarDays size={15}/> {academicYear()}</span></div>
            <div className="student-planner-grid">
              <form className="student-card student-add-task" onSubmit={addTask}><span className="student-card-icon mint"><Plus size={18}/></span><h2>Add a study task</h2><p>Choose one specific goal you can complete.</p><label htmlFor="student-task-title">Task</label><input id="student-task-title" value={taskTitle} onChange={event => { setTaskTitle(event.target.value); setTaskError('') }} placeholder="e.g. Revise Newton’s laws" required maxLength={120}/><div className="student-form-grid two"><label>Subject<select value={taskSubject} onChange={event => setTaskSubject(event.target.value)}><option>Physics</option><option>Chemistry</option><option>Mathematics</option><option>Biology</option><option>Boards</option><option>Other</option></select></label><label>Due date<input type="date" value={taskDate} min={today} onChange={event => setTaskDate(event.target.value)}/></label></div>{taskError && <p className="student-form-error" role="alert">{taskError}</p>}<button className="student-primary-button" type="submit"><Plus size={16}/> Add to planner</button></form>
              <div className="student-card student-planner-tasks"><div className="student-card-heading"><div><span className="student-card-icon lavender"><ClipboardList size={18}/></span><div><h2>Your tasks</h2><p>{tasks.filter(task => !task.done).length} pending · {tasks.filter(task => task.done).length} completed</p></div></div></div>
                {tasks.length ? <div className="student-task-list">{tasks.slice().sort((a, b) => Number(a.done) - Number(b.done) || (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31')).map(task => <TaskRow key={task.id} task={task} onToggle={() => updateTask(task.id, { done: !task.done })} onDelete={() => removeTask(task.id)}/>)}</div> : <div className="student-empty-state"><span className="student-empty-icon"><CalendarDays size={22}/></span><strong>Your planner is ready</strong><p>Add a study task to create your first plan.</p></div>}
              </div>
            </div>
          </section>}

          {activePage === 'assistant' && <NexoraAI profile={profile} tasks={tasks} initialQuestion={mascotQuestion} onBack={() => setActivePage('overview')}/>}
          {!['overview', 'profile', 'planner', 'assistant'].includes(activePage) && <StudentModules page={activePage} profile={profile} onThemeChange={setStudentTheme}/>}
        </main>
      </div>
    </div>
    <NexoraMascot context="student" onAction={prompt => {
      setMascotQuestion(prompt)
      setActivePage('assistant')
    }}/>
  </div>
}

function StudentField({ label, value, onChange, type = 'text', ...props }) {
  const id = `student-field-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  return <label className="student-field" htmlFor={id}>{label}<input id={id} type={type} value={value || ''} onChange={event => onChange(event.target.value)} {...props}/></label>
}

function StudentSelect({ label, value, onChange, options }) {
  const id = `student-field-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  return <label className="student-field" htmlFor={id}>{label}<select id={id} value={value || ''} onChange={event => onChange(event.target.value)}><option value="">Select</option>{options.map(option => <option key={option} value={option}>{option}</option>)}</select></label>
}

function TaskRow({ task, onToggle, onDelete }) {
  return <div className={`student-task-row ${task.done ? 'is-done' : ''}`}>
    <button type="button" className="student-task-check" onClick={onToggle} aria-label={`${task.done ? 'Mark incomplete' : 'Mark complete'}: ${task.title}`} aria-pressed={task.done}>{task.done && <Check size={13}/>}</button>
    <span className="student-task-copy"><strong>{task.title}</strong><small>{task.subject}{task.dueDate ? ` · ${new Date(`${task.dueDate}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}` : ''}</small></span>
    <button type="button" className="student-task-delete" onClick={onDelete} aria-label={`Delete task: ${task.title}`}><Trash2 size={15}/></button>
  </div>
}

export default StudentDashboard
