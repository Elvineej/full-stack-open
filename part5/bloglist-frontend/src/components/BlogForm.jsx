import { useState } from 'react'
import { Button, Paper, Stack, TextField, Typography } from '@mui/material'

const emptyBlog = { title: '', author: '', url: '' }

const BlogForm = ({ createBlog, onCancel, disabled = false }) => {
  const [blog, setBlog] = useState(emptyBlog)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async event => {
    event.preventDefault()
    if (disabled || submitting) return

    setSubmitting(true)
    try {
      const result = await createBlog({ ...blog })
      if (result !== false) setBlog(emptyBlog)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Paper variant="outlined" sx={{ p: 3, maxWidth: 640, mx: 'auto' }}>
      <Typography variant="h5" component="h2" gutterBottom>
        create new
      </Typography>

      <Stack component="form" spacing={2} onSubmit={handleSubmit}>
        {['title', 'author', 'url'].map(field => (
          <TextField
            key={field}
            id={`blog-${field}`}
            label={field}
            name={field}
            value={blog[field]}
            required={field !== 'author'}
            disabled={disabled || submitting}
            fullWidth
            onChange={event => {
              const value = event.target.value
              setBlog(current => ({ ...current, [field]: value }))
            }}
          />
        ))}

        <Button
          type="submit"
          variant="contained"
          disabled={disabled || submitting}
        >
          create
        </Button>

        <Button
          type="button"
          onClick={onCancel}
          disabled={disabled || submitting}
        >
          cancel
        </Button>
      </Stack>
    </Paper>
  )
}

export default BlogForm
