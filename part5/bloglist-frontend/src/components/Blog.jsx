import { Button, Card, CardContent, Stack, Typography } from '@mui/material'

const Blog = ({ blog, user, onLike, onRemove, disabled = false }) => {
  const isOwner = Boolean(
    user?.username && blog.user?.username === user.username
  )

  return (
    <Card className="blog" variant="outlined">
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="h5" component="h2">
            {blog.title}
          </Typography>

          <Typography>{blog.author}</Typography>

          <Typography className="blog-url">
            {blog.url}
          </Typography>

          <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <Typography className="blog-likes">
              likes {blog.likes ?? 0}
            </Typography>

            {user && (
              <Button
                variant="contained"
                disabled={disabled}
                onClick={() => onLike(blog)}
              >
                like
              </Button>
            )}
          </Stack>

          <Typography className="blog-owner">
            added by {blog.user?.name || blog.user?.username || 'Unknown user'}
          </Typography>

          {isOwner && (
            <Button
              color="error"
              variant="outlined"
              disabled={disabled}
              onClick={() => onRemove(blog)}
            >
              remove
            </Button>
          )}
        </Stack>
      </CardContent>
    </Card>
  )
}

export default Blog