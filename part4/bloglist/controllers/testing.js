const testingRouter = require('express').Router()
const mongoose = require('mongoose')
const Blog = require('../models/blog')
const User = require('../models/user')

testingRouter.post('/reset', async (request, response) => {
  if (
    process.env.NODE_ENV !== 'test' ||
    mongoose.connection.name !== 'fso_bloglist_e2e'
  ) {
    return response.status(403).json({
      error: 'Reset is restricted to the isolated E2E database',
    })
  }

  await Blog.deleteMany({})
  await User.deleteMany({})

  response.status(204).end()
})

module.exports = testingRouter