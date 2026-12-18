import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { Container, Typography } from '@mui/material'
import BlogList from './components/BlogList'
import BlogDetails from './components/BlogDetails'
import BlogForm from './components/BlogForm'
import Navigation from './components/Navigation'
import LoginForm from './components/LoginForm'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'

const storageKey = 'loggedBloglistUser'

const restoreUser = () => {
  try {
    const user = JSON.parse(localStorage.getItem(storageKey))
    return typeof user?.token === 'string' &&
      user.token &&
      typeof user.username === 'string'
      ? user
      : null
  } catch {
    return null
  }
}

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(restoreUser)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [notification, setNotification] = useState(null)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)

  const navigate = useNavigate()

  const notify = (type, message) => {
    setNotification({ type, message })
  }

  useEffect(() => {
    let active = true

    blogService.getAll()
      .then(result => {
        if (active) setBlogs(result)
      })
      .catch(() => {
        if (active) {
          setNotification({
            type: 'error',
            message: 'Could not load blogs',
          })
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!notification) return

    const timeout = setTimeout(
      () => setNotification(null), 5000
    )

    return () => clearTimeout(timeout)
  }, [notification])

  const handleLogin = async event => {
    event.preventDefault()
    if (busy) return

    setBusy(true)

    try {
      const result = await loginService.login({
        username, password,
      })

      localStorage.setItem(storageKey, JSON.stringify(result))
      setUser(result)
      navigate('/', { replace: true })
      setUsername('')
      setPassword('')
      notify('success', 'Successfully logged in')
    } catch (error) {
      notify(
        'error',
        error.response?.data?.error || 'Login failed'
      )
      setPassword('')
    } finally {
      setBusy(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem(storageKey)
    setUser(null)
    setNotification(null)
    navigate('/', { replace: true })
  }

  const handleCreate = async newBlog => {
    if (!user || busy || loading) return false

    setBusy(true)

    try {
      const created = await blogService.create(
        newBlog, user.token
      )

      setBlogs(current => [...current, created])
      navigate('/')

      notify(
        'success',
        `a new blog ${created.title} by ${created.author || 'unknown author'} added`
      )

      return true
    } catch (error) {
      notify(
        'error',
        error.response?.data?.error || 'Could not create blog'
      )

      return false
    } finally {
      setBusy(false)
    }
  }

  const handleLike = async blog => {
    if (!user || busy || loading) return

    setBusy(true)

    try {
      const updated = await blogService.update(
        blog.id,
        { likes: (blog.likes ?? 0) + 1 },
        user.token
      )

      setBlogs(current => current.map(item =>
        item.id === blog.id
          ? {
              ...item,
              ...updated,
              user: updated.user?.username
                ? updated.user
                : item.user,
            }
          : item
      ))
    } catch (error) {
      notify(
        'error',
        error.response?.data?.error || 'Could not update likes'
      )
    } finally {
      setBusy(false)
    }
  }

  const handleRemove = async blog => {
    if (!user || busy || loading) return
    if (blog.user?.username !== user.username) return

    const confirmed = window.confirm(
      `Remove blog ${blog.title} by ${blog.author || 'unknown author'}?`
    )

    if (!confirmed) return

    setBusy(true)

    try {
      await blogService.remove(blog.id, user.token)

      setBlogs(current => current.filter(
        item => item.id !== blog.id
      ))

      navigate('/')
      notify('success', `Blog ${blog.title} removed`)
    } catch (error) {
      notify(
        'error',
        error.response?.data?.error || 'Could not remove blog'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Bloglist
      </Typography>

      <Navigation
        user={user}
        onLogout={handleLogout}
        busy={busy}
      />

      <Notification notification={notification} />

      <Routes>
        <Route
          path="/"
          element={<BlogList blogs={blogs} loading={loading} />}
        />

        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/" replace />
            ) : (
              <LoginForm
                username={username}
                password={password}
                setUsername={setUsername}
                setPassword={setPassword}
                onSubmit={handleLogin}
                busy={busy}
              />
            )
          }
        />

        <Route
          path="/blogs/:id"
          element={
            <BlogDetails
              blogs={blogs}
              loading={loading}
              user={user}
              onLike={handleLike}
              onRemove={handleRemove}
              disabled={busy || loading}
            />
          }
        />

        <Route
          path="/create"
          element={
            user ? (
              <BlogForm
                createBlog={handleCreate}
                onCancel={() => navigate('/')}
                disabled={busy || loading}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Container>
  )
}

export default App
