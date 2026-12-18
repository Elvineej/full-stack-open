import { Link } from 'react-router-dom'
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'

const BlogList = ({ blogs, loading }) => {
  if (loading) return <p>Loading blogs...</p>

  const sortedBlogs = [...blogs].sort(
    (a, b) => (b.likes ?? 0) - (a.likes ?? 0)
  )

  return (
    <>
      <Typography variant="h4" component="h2" gutterBottom>
        Blogs
      </Typography>

      {sortedBlogs.length === 0 ? (
        <Typography>No blogs available.</Typography>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Author</TableCell>
                <TableCell align="right">Likes</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedBlogs.map(blog => (
                <TableRow key={blog.id} className="blog">
                  <TableCell>
                    <Link to={`/blogs/${blog.id}`}>
                      {blog.title}
                    </Link>
                  </TableCell>
                  <TableCell>{blog.author}</TableCell>
                  <TableCell align="right">
                    {blog.likes ?? 0}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </>
  )
}

export default BlogList