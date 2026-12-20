import { useEffect, useState } from 'react'

const TASKS_URL = '/api/tasks'
const AUTH_URL = '/api/auth'

const request = async (path = '', options = {}, token = '') => {
  const headers = new Headers(options.headers)

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  let response

  try {
    response = await fetch(
      path.startsWith('/api/') ? path : `${TASKS_URL}${path}`,
      {
        ...options,
        headers,
        credentials: 'include',
      },
    )
  } catch (fetchError) {
    const networkError = new Error(
      'Unable to connect to the server. Please check your connection and try again.',
    )
    networkError.isNetworkError = true
    networkError.cause = fetchError
    throw networkError
  }

  const responseText = await response.text()
  let data = null

  if (responseText) {
    try {
      data = JSON.parse(responseText)
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    const requestError = new Error(getHttpErrorMessage(response.status, data))
    requestError.status = response.status
    throw requestError
  }

  return data
}

const getErrorMessage = (error, fallback) =>
  error instanceof Error ? error.message : fallback

const getHttpErrorMessage = (status, data) => {
  if (data?.message) {
    return data.message
  }

  if (status === 400) {
    return 'The request could not be processed. Please check your information.'
  }

  if (status === 401) {
    return 'Your session has expired. Please sign in again.'
  }

  if (status === 403) {
    return 'You do not have permission to perform this action.'
  }

  if (status === 404) {
    return 'The requested task could not be found.'
  }

  if (status === 409) {
    return 'This request conflicts with the current task information.'
  }

  if (status === 429) {
    return 'Too many requests. Please wait and try again.'
  }

  if (status >= 500) {
    return 'The server is temporarily unavailable. Please try again.'
  }

  return 'The request could not be completed. Please try again.'
}

const formatDate = (value) => {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const formatDueDate = (value) => {
  if (!value) {
    return 'No due date'
  }

  return `Due ${formatDate(value)}`
}

const dashboardStyles = `
  #root {
    width: 100%;
    max-width: none;
    margin: 0;
    border: 0;
    text-align: left;
  }

  body {
    min-width: 320px;
    background: #f5f7fb;
  }

  * {
    box-sizing: border-box;
  }

  button,
  input,
  textarea {
    font: inherit;
  }

  button,
  input,
  textarea {
    -webkit-tap-highlight-color: transparent;
  }

  .taskflow-app {
    --taskflow-primary: #3f57d7;
    --taskflow-primary-hover: #344bc2;
    --taskflow-text: #1f2937;
    --taskflow-muted: #667085;
    --taskflow-border: #dfe5ee;
    --taskflow-surface: #ffffff;
    --taskflow-background: #f5f7fb;
    min-height: 100vh;
    color: var(--taskflow-text);
    background: var(--taskflow-background);
  }

  .taskflow-shell {
    width: min(1180px, calc(100% - 32px));
    margin: 0 auto;
    padding: 52px 0 72px;
  }

  .taskflow-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    margin-bottom: 32px;
  }

  .taskflow-eyebrow {
    margin: 0 0 8px;
    color: var(--taskflow-primary);
    font-size: 0.78rem;
    font-weight: 800;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  .taskflow-header h1 {
    margin: 0;
    color: var(--taskflow-text);
    font-size: clamp(2.25rem, 5vw, 3.35rem);
    line-height: 1.05;
    letter-spacing: -0.04em;
  }

  .taskflow-header p:last-child {
    max-width: 560px;
    margin: 12px 0 0;
    color: var(--taskflow-muted);
  }

  .taskflow-count {
    flex: 0 0 auto;
    padding: 10px 14px;
    border: 1px solid #dce3ee;
    border-radius: 999px;
    color: var(--taskflow-primary);
    background: #ffffff;
    font-size: 0.9rem;
    font-weight: 750;
  }

  .taskflow-error {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 20px;
    padding: 14px 16px;
    border: 1px solid #f2c6c8;
    border-radius: 12px;
    color: #9c2d35;
    background: #fff4f4;
  }

  .taskflow-error p {
    margin: 0;
  }

  .taskflow-error button {
    border: 0;
    color: #9c2d35;
    background: transparent;
    font-weight: 750;
    cursor: pointer;
  }

  .taskflow-layout {
    display: grid;
    grid-template-columns: minmax(280px, 0.8fr) minmax(0, 1.7fr);
    gap: 24px;
    align-items: start;
  }

  .taskflow-card {
    border: 1px solid var(--taskflow-border);
    border-radius: 16px;
    background: var(--taskflow-surface);
    box-shadow: 0 10px 30px rgba(31, 41, 55, 0.06);
  }

  .taskflow-form-card {
    position: sticky;
    top: 24px;
    padding: 26px;
  }

  .taskflow-form-card h2,
  .taskflow-list-heading h2 {
    margin: 0;
    color: var(--taskflow-text);
    font-size: 1.25rem;
  }

  .taskflow-form-card > p {
    margin: 8px 0 20px;
    color: var(--taskflow-muted);
    font-size: 0.92rem;
  }

  .taskflow-field {
    display: grid;
    gap: 8px;
    margin-bottom: 18px;
  }

  .taskflow-field label {
    color: #344054;
    font-size: 0.88rem;
    font-weight: 700;
  }

  .taskflow-field input,
  .taskflow-field textarea {
    width: 100%;
    border: 1px solid #d6dde8;
    border-radius: 9px;
    color: var(--taskflow-text);
    background: #ffffff;
    outline: none;
    transition: border-color 160ms ease, box-shadow 160ms ease;
  }

  .taskflow-field input {
    height: 46px;
    padding: 0 13px;
  }

  .taskflow-field textarea {
    min-height: 120px;
    padding: 12px 13px;
    resize: vertical;
  }

  .taskflow-field input:focus,
  .taskflow-field textarea:focus {
    border-color: var(--taskflow-primary);
    box-shadow: 0 0 0 3px rgba(63, 87, 215, 0.13);
  }

  .taskflow-form-actions {
    display: flex;
    gap: 10px;
  }

  .taskflow-button {
    min-height: 42px;
    padding: 0 16px;
    border: 1px solid transparent;
    border-radius: 9px;
    font-weight: 750;
    cursor: pointer;
    transition: background-color 160ms ease, border-color 160ms ease,
      box-shadow 160ms ease, transform 160ms ease, opacity 160ms ease;
  }

  .taskflow-button:hover:not(:disabled) {
    transform: translateY(-1px);
  }

  .taskflow-button:focus-visible,
  .taskflow-action:focus-visible,
  .taskflow-error button:focus-visible {
    outline: 3px solid rgba(63, 87, 215, 0.22);
    outline-offset: 2px;
  }

  .taskflow-button:disabled {
    cursor: not-allowed;
    opacity: 0.58;
  }

  .taskflow-button-primary {
    color: #ffffff;
    background: var(--taskflow-primary);
  }

  .taskflow-button-primary:hover:not(:disabled) {
    background: var(--taskflow-primary-hover);
  }

  .taskflow-button-secondary {
    border-color: #d6dde8;
    color: #344054;
    background: #ffffff;
  }

  .taskflow-button-secondary:hover:not(:disabled) {
    border-color: #bdc7d6;
    background: #f8fafc;
  }

  .taskflow-list {
    overflow: hidden;
  }

  .taskflow-list-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 22px 24px;
    border-bottom: 1px solid #e8edf4;
  }

  .taskflow-list-heading p {
    margin: 4px 0 0;
    color: var(--taskflow-muted);
    font-size: 0.9rem;
  }

  .taskflow-task {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: 16px;
    margin: 12px 16px;
    padding: 20px;
    border: 1px solid #e1e7ef;
    border-left: 4px solid var(--taskflow-primary);
    border-radius: 12px;
    background: #ffffff;
    transition: border-color 160ms ease, box-shadow 160ms ease,
      transform 160ms ease;
  }

  .taskflow-task:last-child {
    margin-bottom: 16px;
  }

  .taskflow-task:hover {
    border-color: #ccd6e4;
    box-shadow: 0 6px 18px rgba(31, 41, 55, 0.06);
    transform: translateY(-1px);
  }

  .taskflow-task.completed .taskflow-task-title {
    color: #7c8597;
    text-decoration: line-through;
  }

  .taskflow-task.completed {
    border-left-color: #2f9464;
    background: #f8faf9;
  }

  .taskflow-check {
    width: 22px;
    height: 22px;
    margin-top: 2px;
    accent-color: var(--taskflow-primary);
    cursor: pointer;
  }

  .taskflow-check:disabled {
    cursor: wait;
  }

  .taskflow-task-title {
    margin: 0;
    color: var(--taskflow-text);
    font-size: 1.02rem;
    font-weight: 760;
  }

  .taskflow-task-description {
    margin: 7px 0 12px;
    color: var(--taskflow-muted);
    line-height: 1.55;
    white-space: pre-wrap;
  }

  .taskflow-task-meta {
    color: #98a2b3;
    font-size: 0.78rem;
  }

  .taskflow-due-date {
    display: block;
    margin-top: 6px;
    color: var(--taskflow-primary);
    font-size: 0.82rem;
    font-weight: 700;
  }

  .taskflow-task-actions {
    display: flex;
    gap: 8px;
  }

  .taskflow-action {
    min-height: 34px;
    padding: 0 11px;
    border: 1px solid #dce2eb;
    border-radius: 8px;
    color: #344054;
    background: #ffffff;
    font-size: 0.82rem;
    font-weight: 720;
    cursor: pointer;
  }

  .taskflow-action-danger {
    color: #ad2f37;
  }

  .taskflow-action:hover:not(:disabled) {
    border-color: #bdc7d6;
    background: #f8fafc;
  }

  .taskflow-action-danger:hover:not(:disabled) {
    border-color: #e8b9bd;
    background: #fff7f7;
  }

  .taskflow-action:disabled {
    cursor: wait;
    opacity: 0.55;
  }

  .taskflow-loading,
  .taskflow-empty {
    padding: 52px 24px;
    text-align: center;
    color: var(--taskflow-muted);
  }

  .taskflow-spinner {
    width: 30px;
    height: 30px;
    margin: 0 auto 14px;
    border: 3px solid #dbe2ef;
    border-top-color: var(--taskflow-primary);
    border-radius: 50%;
    animation: taskflow-spin 700ms linear infinite;
  }

  .taskflow-auth {
    display: grid;
    min-height: 100vh;
    place-items: center;
    padding: 24px;
    background: #f5f7fb;
  }

  .taskflow-auth-card {
    width: min(440px, 100%);
    padding: 36px;
  }

  .taskflow-auth-card h1 {
    margin: 8px 0 10px;
    color: var(--taskflow-text);
    font-size: clamp(2rem, 8vw, 3rem);
    line-height: 1.05;
  }

  .taskflow-auth-card > p {
    margin: 0 0 24px;
    color: var(--taskflow-muted);
  }

  .taskflow-auth-switch {
    margin-top: 18px;
    text-align: center;
    color: var(--taskflow-muted);
  }

  .taskflow-auth-switch button {
    border: 0;
    color: var(--taskflow-primary);
    background: transparent;
    font-weight: 750;
    cursor: pointer;
  }

  .taskflow-header-actions {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .taskflow-user {
    color: var(--taskflow-muted);
    font-size: 0.9rem;
  }

  @keyframes taskflow-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (max-width: 760px) {
    .taskflow-shell {
      width: min(100% - 24px, 1120px);
      padding: 28px 0 48px;
    }

    .taskflow-header {
      align-items: flex-start;
      flex-direction: column;
      margin-bottom: 20px;
    }

    .taskflow-layout {
      grid-template-columns: 1fr;
    }

    .taskflow-form-card {
      position: static;
    }

    .taskflow-task {
      grid-template-columns: auto 1fr;
      margin: 12px;
      padding: 18px;
    }

    .taskflow-task-actions {
      grid-column: 2;
    }
  }

  @media (max-width: 440px) {
    .taskflow-shell {
      width: min(100% - 20px, 1180px);
    }

    .taskflow-header-actions {
      width: 100%;
      align-items: stretch;
      flex-direction: column;
    }

    .taskflow-auth-card {
      padding: 26px 22px;
    }

    .taskflow-form-actions,
    .taskflow-task-actions {
      flex-direction: column;
    }

    .taskflow-button,
    .taskflow-action {
      width: 100%;
    }
  }
`

function Dashboard() {
  const [tasks, setTasks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [pendingAction, setPendingAction] = useState('')
  const [editingTaskId, setEditingTaskId] = useState(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [authLoading, setAuthLoading] = useState(true)
  const [authToken, setAuthToken] = useState('')
  const [authUser, setAuthUser] = useState(null)
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')

  useEffect(() => {
    let cancelled = false

    const restoreSession = async () => {
      try {
        const data = await request(`${AUTH_URL}/me`)

        if (!cancelled) {
          setAuthToken(data.token)
          setAuthUser(data.user)
        }
      } catch {
        if (!cancelled) {
          setAuthToken('')
          setAuthUser(null)
        }
      } finally {
        if (!cancelled) {
          setAuthLoading(false)
        }
      }
    }

    restoreSession()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!authToken) {
      return undefined
    }

    let cancelled = false

    const loadTasks = async () => {
      setIsLoading(true)

      try {
        const data = await request('', {}, authToken)

        if (!Array.isArray(data)) {
          throw new Error('The server returned an invalid task list.')
        }

        if (!cancelled) {
          setTasks(data)
        }
      } catch (loadError) {
        if (!cancelled) {
          if (loadError.status === 401) {
            setAuthToken('')
            setAuthUser(null)
          } else {
            setError(getErrorMessage(loadError, 'Unable to load tasks.'))
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    loadTasks()

    return () => {
      cancelled = true
    }
  }, [authToken])

  const resetForm = () => {
    setEditingTaskId(null)
    setTitle('')
    setDescription('')
    setDueDate('')
  }

  const clearSessionForUnauthorizedRequest = (requestError) => {
    if (
      requestError.status !== 401 ||
      requestError.isNetworkError
    ) {
      return false
    }

    setAuthToken('')
    setAuthUser(null)
    setTasks([])
    setError('')
    return true
  }

  const handleAuth = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    setError('')

    try {
      const data = await request(`${AUTH_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authEmail,
          password: authPassword,
        }),
      })

      setAuthToken(data.token)
      setAuthUser(data.user)
      setAuthEmail('')
      setAuthPassword('')
    } catch (authError) {
      setError(getErrorMessage(authError, 'Authentication failed.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleLogout = async () => {
    setIsSubmitting(true)
    setError('')

    try {
      await request(`${AUTH_URL}/logout`, { method: 'POST' }, authToken)
    } catch (logoutError) {
      setError(getErrorMessage(logoutError, 'Unable to log out.'))
    } finally {
      setAuthToken('')
      setAuthUser(null)
      setTasks([])
      setIsSubmitting(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const trimmedTitle = title.trim()
    const trimmedDescription = description.trim()

    if (!trimmedTitle) {
      setError('Task title is required.')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      if (editingTaskId) {
        const data = await request(`/${editingTaskId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: trimmedTitle,
            description: trimmedDescription,
            dueDate: dueDate || null,
          }),
        }, authToken)

        if (!data?.task) {
          throw new Error('The server did not return the updated task.')
        }

        setTasks((currentTasks) =>
          currentTasks.map((task) =>
            task._id === editingTaskId ? data.task : task,
          ),
        )
      } else {
        const data = await request('', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: trimmedTitle,
            description: trimmedDescription,
            dueDate: dueDate || null,
          }),
        }, authToken)

        if (!data?.task) {
          throw new Error('The server did not return the created task.')
        }

        setTasks((currentTasks) => [data.task, ...currentTasks])
      }

      resetForm()
    } catch (submitError) {
      if (!clearSessionForUnauthorizedRequest(submitError)) {
        setError(getErrorMessage(submitError, 'Unable to save the task.'))
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEdit = (task) => {
    setEditingTaskId(task._id)
    setTitle(task.title)
    setDescription(task.description || '')
    setDueDate(task.dueDate ? task.dueDate.slice(0, 10) : '')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleToggle = async (task) => {
    setPendingAction(`toggle-${task._id}`)
    setError('')

    try {
      const data = await request(`/${task._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isCompleted: !task.isCompleted }),
      }, authToken)

      if (!data?.task) {
        throw new Error('The server did not return the updated task.')
      }

      setTasks((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask._id === task._id ? data.task : currentTask,
        ),
      )
    } catch (toggleError) {
      if (!clearSessionForUnauthorizedRequest(toggleError)) {
        setError(getErrorMessage(toggleError, 'Unable to update the task.'))
      }
    } finally {
      setPendingAction('')
    }
  }

  const handleDelete = async (task) => {
    const confirmed = window.confirm(
      `Delete "${task.title}"? This action cannot be undone.`,
    )

    if (!confirmed) {
      return
    }

    setPendingAction(`delete-${task._id}`)
    setError('')

    try {
      await request(`/${task._id}`, { method: 'DELETE' }, authToken)
      setTasks((currentTasks) =>
        currentTasks.filter((currentTask) => currentTask._id !== task._id),
      )

      if (editingTaskId === task._id) {
        resetForm()
      }
    } catch (deleteError) {
      if (!clearSessionForUnauthorizedRequest(deleteError)) {
        setError(getErrorMessage(deleteError, 'Unable to delete the task.'))
      }
    } finally {
      setPendingAction('')
    }
  }

  const completedCount = tasks.filter((task) => task.isCompleted).length

  if (authLoading) {
    return (
      <main className="taskflow-app taskflow-auth">
        <div className="taskflow-loading" role="status">
          <div className="taskflow-spinner" aria-hidden="true" />
          Restoring your session...
        </div>
      </main>
    )
  }

  if (!authUser) {
    return (
      <>
        <style>{dashboardStyles}</style>
        <main className="taskflow-app taskflow-auth">
          <section className="taskflow-card taskflow-auth-card">
            <p className="taskflow-eyebrow">TaskFlow</p>
            <h1>Welcome back.</h1>
            <p>Sign in to view and manage your tasks.</p>

            {error && (
              <div className="taskflow-error" role="alert">
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleAuth}>
              <div className="taskflow-field">
                <label htmlFor="auth-email">Email</label>
                <input
                  id="auth-email"
                  type="email"
                  value={authEmail}
                  onChange={(event) => setAuthEmail(event.target.value)}
                  autoComplete="email"
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="taskflow-field">
                <label htmlFor="auth-password">Password</label>
                <input
                  id="auth-password"
                  type="password"
                  value={authPassword}
                  onChange={(event) => setAuthPassword(event.target.value)}
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  required
                />
              </div>

              <button
                className="taskflow-button taskflow-button-primary"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? 'Please wait...'
                  : 'Sign in'}
              </button>
            </form>
          </section>
        </main>
      </>
    )
  }

  return (
    <>
      <style>{dashboardStyles}</style>
      <main className="taskflow-app">
        <div className="taskflow-shell">
          <header className="taskflow-header">
            <div>
              <p className="taskflow-eyebrow">TaskFlow</p>
              <h1>Keep work moving.</h1>
              <p>
                Add tasks, update details, and mark work complete from one
                focused dashboard.
              </p>
            </div>
            <div className="taskflow-header-actions">
              <span className="taskflow-user">{authUser.name}</span>
              {!isLoading && (
                <span className="taskflow-count">
                  {completedCount} of {tasks.length} complete
                </span>
              )}
              <button
                className="taskflow-button taskflow-button-secondary"
                type="button"
                onClick={handleLogout}
                disabled={isSubmitting}
              >
                Log out
              </button>
            </div>
          </header>

          {error && (
            <div className="taskflow-error" role="alert">
              <p>{error}</p>
              <button type="button" onClick={() => setError('')}>
                Dismiss
              </button>
            </div>
          )}

          <div className="taskflow-layout">
            <section className="taskflow-card taskflow-form-card">
              <h2>{editingTaskId ? 'Edit task' : 'Add a task'}</h2>
              <p>
                {editingTaskId
                  ? 'Update the task details and save your changes.'
                  : 'Create a task with a clear title and optional details.'}
              </p>

              <form onSubmit={handleSubmit}>
                <div className="taskflow-field">
                  <label htmlFor="task-title">Title</label>
                  <input
                    id="task-title"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="What needs to be done?"
                    disabled={isSubmitting}
                    required
                  />
                </div>

                <div className="taskflow-field">
                  <label htmlFor="task-description">Description</label>
                  <textarea
                    id="task-description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Add optional details"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="taskflow-field">
                  <label htmlFor="task-due-date">Due date</label>
                  <input
                    id="task-due-date"
                    type="date"
                    value={dueDate}
                    onChange={(event) => setDueDate(event.target.value)}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="taskflow-form-actions">
                  <button
                    className="taskflow-button taskflow-button-primary"
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? 'Saving...'
                      : editingTaskId
                        ? 'Save changes'
                        : 'Add task'}
                  </button>

                  {editingTaskId && (
                    <button
                      className="taskflow-button taskflow-button-secondary"
                      type="button"
                      onClick={resetForm}
                      disabled={isSubmitting}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="taskflow-card taskflow-list">
              <div className="taskflow-list-heading">
                <div>
                  <h2>Your tasks</h2>
                  <p>Check a task to mark it complete.</p>
                </div>
              </div>

              {isLoading ? (
                <div className="taskflow-loading" role="status">
                  <div className="taskflow-spinner" aria-hidden="true" />
                  Loading tasks...
                </div>
              ) : tasks.length === 0 ? (
                <div className="taskflow-empty">
                  No tasks yet. Add your first task to get started.
                </div>
              ) : (
                tasks.map((task) => {
                  const isTogglePending =
                    pendingAction === `toggle-${task._id}`
                  const isDeletePending =
                    pendingAction === `delete-${task._id}`

                  return (
                    <article
                      className={`taskflow-task ${
                        task.isCompleted ? 'completed' : ''
                      }`}
                      key={task._id}
                    >
                      <input
                        className="taskflow-check"
                        type="checkbox"
                        checked={Boolean(task.isCompleted)}
                        onChange={() => handleToggle(task)}
                        disabled={Boolean(pendingAction)}
                        aria-label={`Mark ${task.title} ${
                          task.isCompleted ? 'incomplete' : 'complete'
                        }`}
                      />

                      <div>
                        <h3 className="taskflow-task-title">{task.title}</h3>
                        {task.description && (
                          <p className="taskflow-task-description">
                            {task.description}
                          </p>
                        )}
                        <span className="taskflow-due-date">
                          {formatDueDate(task.dueDate)}
                        </span>
                        <span className="taskflow-task-meta">
                          Created {formatDate(task.createdAt)}
                        </span>
                      </div>

                      <div className="taskflow-task-actions">
                        <button
                          className="taskflow-action"
                          type="button"
                          onClick={() => handleEdit(task)}
                          disabled={Boolean(pendingAction)}
                        >
                          Edit
                        </button>
                        <button
                          className="taskflow-action taskflow-action-danger"
                          type="button"
                          onClick={() => handleDelete(task)}
                          disabled={Boolean(pendingAction)}
                        >
                          {isDeletePending ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>

                      {isTogglePending && (
                        <span className="taskflow-task-meta">Updating...</span>
                      )}
                    </article>
                  )
                })
              )}
            </section>
          </div>
        </div>
      </main>
    </>
  )
}

export default Dashboard