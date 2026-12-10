import { useRef, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'taskdock.tasks'
const filters = ['All', 'Pending', 'Completed']

// Ignore malformed records so old or invalid browser data never breaks the app.
function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(saved)) return []
    const ids = new Set()
    return saved.filter((task) => {
      const valid = task && typeof task.id === 'string' && !ids.has(task.id)
        && typeof task.title === 'string' && task.title.trim().length > 0
        && typeof task.description === 'string' && typeof task.completed === 'boolean'
      if (valid) ids.add(task.id)
      return valid
    })
  } catch {
    return []
  }
}

function Icon({ name }) {
  const paths = {
    dock: <><rect x="4" y="3" width="16" height="18" rx="4" /><path d="m8 12 3 3 5-6" /></>,
    list: <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    circleCheck: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    trash: <><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" /></>,
  }
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function TaskForm({ onAdd }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const titleInput = useRef(null)

  function handleSubmit(event) {
    event.preventDefault()
    if (!title.trim()) {
      setError('Give your task a title to get started.')
      titleInput.current.focus()
      return
    }
    onAdd(title.trim(), description.trim())
    setTitle('')
    setDescription('')
    setError('')
    titleInput.current.focus()
  }

  return (
    <section className="card create-card" aria-labelledby="create-heading">
      <div className="section-heading"><Icon name="plus" /><h2 id="create-heading">Create a task</h2></div>
      <p className="section-description">A little focus goes a long way.</p>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="task-title">Task title <span className="required">*</span></label>
        <input ref={titleInput} id="task-title" placeholder="What needs to get done?" value={title} onChange={(event) => { setTitle(event.target.value); setError('') }} maxLength={120} required aria-invalid={Boolean(error)} aria-describedby={error ? 'title-error' : undefined} />
        {error && <p className="form-error" id="title-error" role="alert">{error}</p>}
        <label htmlFor="task-description">Description <span className="optional">optional</span></label>
        <textarea id="task-description" placeholder="Add a few details…" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={300} rows={4} />
        <button className="add-button" type="submit"><Icon name="plus" />Add task</button>
      </form>
      <div className="form-note"><Icon name="dock" /><span>One task at a time. You’ve got this.</span></div>
    </section>
  )
}

function TaskItem({ task, onToggle, onDelete }) {
  return (
    <li className={`task-item ${task.completed ? 'is-completed' : ''}`}>
      <label className="task-checkbox">
        <input type="checkbox" checked={task.completed} onChange={() => onToggle(task.id)} aria-label={`Mark ${task.title} as ${task.completed ? 'pending' : 'completed'}`} />
        <span className="check-indicator"><Icon name="check" /></span>
      </label>
      <div className="task-content"><h3>{task.title}</h3>{task.description && <p>{task.description}</p>}<span className={`status ${task.completed ? 'done' : ''}`}>{task.completed ? 'Completed' : 'Pending'}</span></div>
      <button className="delete-button" type="button" onClick={() => onDelete(task.id)} aria-label={`Delete task: ${task.title}`} title="Delete task"><Icon name="trash" /></button>
    </li>
  )
}

function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [filter, setFilter] = useState('All')
  const [storageError, setStorageError] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  // Save alongside each user action, keeping storage failures recoverable.
  function updateTasks(nextTasks) {
    setTasks(nextTasks)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTasks))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }

  const completed = tasks.filter((task) => task.completed).length
  const counts = { All: tasks.length, Pending: tasks.length - completed, Completed: completed }
  const visibleTasks = tasks.filter((task) => filter === 'All' || (filter === 'Completed' ? task.completed : !task.completed))

  function addTask(title, description) {
    const newTask = { id: crypto.randomUUID(), title, description, completed: false }
    updateTasks([newTask, ...tasks])
    setFilter('All')
    setAnnouncement(`Added task: ${title}`)
  }

  function toggleTask(id) {
    updateTasks(tasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task))
  }

  function deleteTask(id) {
    updateTasks(tasks.filter((task) => task.id !== id))
    setAnnouncement('Task deleted.')
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-icon"><Icon name="dock" /></div>
        <div><h1>TaskDock<span className="brand-dot">.</span></h1><p>Small tasks. Steady progress.</p></div>
        <span className="header-label">YOUR EVERYDAY TASK SPACE</span>
      </header>
      <main>
        <section className="stats" aria-label="Task overview">
          {[{ label: 'Total tasks', value: counts.All, icon: 'list', color: 'indigo' }, { label: 'Pending', value: counts.Pending, icon: 'clock', color: 'amber' }, { label: 'Completed', value: counts.Completed, icon: 'circleCheck', color: 'green' }].map((stat) => (
            <div className="card stat-card" key={stat.label}><div><p>{stat.label}</p><strong>{stat.value}</strong></div><span className={`stat-icon ${stat.color}`}><Icon name={stat.icon} /></span></div>
          ))}
        </section>
        {storageError && <p className="storage-warning" role="alert">Your browser couldn’t save your tasks. You can keep working, but changes may be lost when you refresh.</p>}
        <div className="workspace">
          <TaskForm onAdd={addTask} />
          <section className="card tasks-card" aria-labelledby="tasks-heading">
            <div className="list-heading"><div><h2 id="tasks-heading">Your tasks <span className="count-badge">{tasks.length}</span></h2><p className="section-description">Make room for what matters.</p></div><Icon name="list" /></div>
            <div className="filter-bar" role="group" aria-label="Filter tasks">{filters.map((name) => <button type="button" key={name} className={`filter-button ${filter === name ? 'active' : ''}`} aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}<span>{counts[name]}</span></button>)}</div>
            {visibleTasks.length > 0 ? <ul className="task-list">{visibleTasks.map((task) => <TaskItem key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />)}</ul> : (
              <div className="empty-state">
                <div className="empty-art"><span className="empty-orbit orbit-one" /><span className="empty-orbit orbit-two" /><div className="empty-paper"><Icon name="dock" /><span /><span /></div><span className="empty-check"><Icon name="check" /></span></div>
                <h3>{tasks.length === 0 ? 'A fresh start, a clear mind.' : `No ${filter.toLowerCase()} tasks.`}</h3>
                <p>{tasks.length === 0 ? 'Your next small win starts here. Add your first task and let’s get going.' : filter === 'Pending' ? 'You’re all caught up. Enjoy a little breathing room.' : 'Every small step counts. Check off a task to see it here.'}</p>
                {tasks.length === 0 && <span className="empty-hint"><Icon name="plus" />Create a task to get started</span>}
              </div>
            )}
            <div className="list-footer"><span className="footer-dot" />{counts.Pending === 0 ? 'A little space for your next big idea.' : `${counts.Pending} ${counts.Pending === 1 ? 'task' : 'tasks'} left. Keep the momentum going.`}</div>
          </section>
        </div>
      </main>
      <footer className="app-footer"><Icon name="dock" /><span>A lighter list. A clearer day.</span><span className="local-note">{storageError ? 'Storage unavailable' : 'Saved locally, just for you'}</span></footer>
      <div className="sr-only" role="status">{announcement}</div>
    </div>
  )
}

export default App
