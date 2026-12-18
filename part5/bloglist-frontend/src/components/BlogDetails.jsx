import { useParams } from 'react-router-dom'
import { Typography } from '@mui/material'
import Blog from './Blog'

const BlogDetails = ({
  blogs,
  loading,
  user,
  onLike,
  onRemove,
  disabled,
}) => {
  const { id } = useParams()

  if (loading) return <p>Loading blogs...</p>

  const blog = blogs.find(item => item.id === id)

  if (!blog) {
    return <Typography>Blog not found.</Typography>
  }

  return (
    <Blog
      blog={blog}
      user={user}
      onLike={onLike}
      onRemove={onRemove}
      disabled={disabled}
    />
  )
}

export default BlogDetails