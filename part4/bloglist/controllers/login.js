const loginRouter = require('express').Router()
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const User = require('../models/user')
const config = require('../utils/config')

loginRouter.post('/', async (request, response) => {
  const { username, password } = request.body || {}

  if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    return response.status(401).json({
      error: 'invalid username or password',
    })
  }

  const user = await User.findOne({ username: username.trim() })

  const passwordCorrect = user
    ? await bcrypt.compare(password, user.passwordHash)
    : false

  if (!user || !passwordCorrect) {
    return response.status(401).json({
      error: 'invalid username or password',
    })
  }

  if (!config.SECRET) {
    throw new Error('JWT secret is not configured')
  }

  const token = jwt.sign(
    {
      username: user.username,
      id: user._id.toString(),
    },
    config.SECRET,
    {
      algorithm: 'HS256',
      expiresIn: '1h',
    }
  )

  response.status(200).json({
    token,
    username: user.username,
    name: user.name,
  })
})

module.exports = loginRouter