const unknownEndpoint = (request, response) => {
  response.status(404).json({
    error: 'unknown endpoint',
  })
}

const errorHandler = (error, request, response, next) => {
  if (response.headersSent) {
    return next(error)
  }

  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({
      error: 'invalid JSON',
    })
  }

  if (error.name === 'CastError') {
    return response.status(400).json({
      error: 'malformatted id',
    })
  }

  if (error.name === 'ValidationError') {
    return response.status(400).json({
      error: error.message,
    })
  }

  if (error.code === 11000) {
    return response.status(400).json({
      error: 'name must be unique',
    })
  }

  console.error('Unexpected request error:', error.name)

  return response.status(500).json({
    error: 'internal server error',
  })
}

module.exports = {
  unknownEndpoint,
  errorHandler,
}
