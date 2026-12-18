const dummy = () => 1

const totalLikes = blogs =>
  blogs.reduce((total, blog) => total + blog.likes, 0)

const favoriteBlog = blogs => {
  if (blogs.length === 0) {
    return null
  }

  return blogs.reduce((favorite, blog) =>
    blog.likes > favorite.likes ? blog : favorite
  )
}

const aggregateAuthors = (blogs, key, valueFor) => {
  const totals = new Map()

  for (const blog of blogs) {
    const current = totals.get(blog.author) || 0
    totals.set(blog.author, current + valueFor(blog))
  }

  let winner = null

  for (const [author, total] of totals) {
    if (winner === null || total > winner[key]) {
      winner = {
        author,
        [key]: total,
      }
    }
  }

  return winner
}

const mostBlogs = blogs =>
  aggregateAuthors(blogs, 'blogs', () => 1)

const mostLikes = blogs =>
  aggregateAuthors(blogs, 'likes', blog => blog.likes)

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes,
}
