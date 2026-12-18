const logger = require('./logger')

const unknownEndpoint = (request, response) => {
  response.status(404).json({ error: 'unknown endpoint' })
}

const errorHandler = (error, request, response, next) => {
  logger.error(error.message)

  if (response.headersSent) {
    return next(error)
  }

  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'invalid JSON' })
  }

  if (error.name === 'CastError') {
    return response.status(400).json({ error: 'malformatted id' })
  }

  if (error.code === 11000) {
    return response.status(400).json({ error: 'username must be unique' })
  }

  if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  }

  response.status(500).json({ error: 'internal server error' })
}

const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const User = require('../models/user')
const config = require('./config')

const tokenExtractor = (request, response, next) => {
  const authorization = request.get('authorization') || ''
  const match = authorization.match(/^Bearer\s+(\S+)$/i)

  request.token = match ? match[1] : null
  next()
}

const userExtractor = async (request, response, next) => {
  if (!request.token) {
    return response.status(401).json({ error: 'token missing' })
  }

  if (!config.SECRET) {
    throw new Error('JWT secret is not configured')
  }

  let decodedToken

  try {
    decodedToken = jwt.verify(request.token, config.SECRET, {
      algorithms: ['HS256'],
    })
  } catch (error) {
    return response.status(401).json({
      error: error.name === 'TokenExpiredError'
        ? 'token expired'
        : 'token invalid',
    })
  }

  if (
    !decodedToken ||
    typeof decodedToken.id !== 'string' ||
    !mongoose.isObjectIdOrHexString(decodedToken.id)
  ) {
    return response.status(401).json({ error: 'token invalid' })
  }

  const user = await User.findById(decodedToken.id)

  if (!user) {
    return response.status(401).json({ error: 'user not found' })
  }

  request.user = user
  next()
}

module.exports = {
  unknownEndpoint,
  errorHandler,
  tokenExtractor,
  userExtractor,
}
