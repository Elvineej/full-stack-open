const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const User = require('../models/user')
const { userExtractor } = require('../utils/middleware')

const userFields = { username: 1, name: 1 }

blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user', userFields)
  response.json(blogs)
})

blogsRouter.post('/', userExtractor, async (request, response) => {
  const { title, author, url, likes } = request.body || {}
  const user = request.user

  const blog = new Blog({
    title,
    author,
    url,
    likes,
    user: user._id,
  })

  const savedBlog = await blog.save()

  await User.updateOne(
    { _id: user._id },
    { $addToSet: { blogs: savedBlog._id } }
  )

  await savedBlog.populate('user', userFields)
  response.status(201).json(savedBlog)
})

blogsRouter.delete('/:id', userExtractor, async (request, response) => {
  const blog = await Blog.findById(request.params.id)

  if (!blog) {
    return response.status(404).end()
  }

  if (!blog.user || !blog.user.equals(request.user._id)) {
    return response.status(403).json({
      error: 'only the creator can delete this blog',
    })
  }

  const deletedBlog = await Blog.findOneAndDelete({
    _id: blog._id,
    user: request.user._id,
  })

  if (!deletedBlog) {
    return response.status(404).end()
  }

  await User.updateOne(
    { _id: request.user._id },
    { $pull: { blogs: deletedBlog._id } }
  )

  response.status(204).end()
})

blogsRouter.put('/:id', userExtractor, async (request, response) => {
  const body = request.body || {}
  const updates = {}

  for (const field of ['title', 'author', 'url', 'likes']) {
    if (Object.hasOwn(body, field)) {
      updates[field] = body[field]
    }
  }

  const updatedBlog = await Blog.findByIdAndUpdate(
    request.params.id,
    { $set: updates },
    {
      returnDocument: 'after',
      runValidators: true,
    }
  ).populate('user', userFields)

  if (!updatedBlog) {
    return response.status(404).end()
  }

  response.json(updatedBlog)
})

module.exports = blogsRouter
