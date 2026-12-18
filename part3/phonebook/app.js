const express = require('express')
const morgan = require('morgan')
const path = require('node:path')
const { Person } = require('./models/person')
const {
  unknownEndpoint,
  errorHandler,
} = require('./utils/middleware')

morgan.token('post-body', request =>
  request.method === 'POST'
    ? JSON.stringify(request.body ?? {})
    : ''
)

const createApp = (options = {}) => {
  const app = express()

  app.use(express.json())

  const loggingOptions = options.logStream
    ? { stream: options.logStream }
    : {}

  app.use(morgan(
    ':method :url :status :res[content-length] - :response-time ms :post-body',
    loggingOptions
  ))

  app.get('/api/persons', async (request, response) => {
    const persons = await Person.find({})
    response.json(persons)
  })

  app.get('/info', async (request, response) => {
    const count = await Person.countDocuments({})

    response.send(`
      <p>Phonebook has info for ${count} people</p>
      <p>${new Date().toString()}</p>
    `)
  })

  app.get('/api/persons/:id', async (request, response) => {
    const person = await Person.findById(request.params.id)

    if (!person) {
      return response.status(404).json({
        error: 'person not found',
      })
    }

    return response.json(person)
  })

  app.delete('/api/persons/:id', async (request, response) => {
    await Person.findByIdAndDelete(request.params.id)

    response.status(204).end()
  })

  app.post('/api/persons', async (request, response) => {
    const { name, number } = request.body ?? {}

    if (typeof name !== 'string' || !name.trim()) {
      return response.status(400).json({
        error: 'name missing',
      })
    }

    if (typeof number !== 'string' || !number.trim()) {
      return response.status(400).json({
        error: 'number missing',
      })
    }

    const person = await new Person({
      name,
      number,
    }).save()

    return response.status(201).json(person)
  })

  app.put('/api/persons/:id', async (request, response) => {
    const { name, number } = request.body ?? {}

    if (typeof number !== 'string' || !number.trim()) {
      return response.status(400).json({
        error: 'number missing',
      })
    }

    const person = await Person.findById(request.params.id)

    if (!person) {
      return response.status(404).json({
        error: 'person not found',
      })
    }

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return response.status(400).json({
          error: 'name missing',
        })
      }

      person.name = name
    }

    person.number = number

    const updated = await person.save()

    return response.json(updated)
  })

  app.use(express.static(path.join(__dirname, 'dist')))
  app.use(unknownEndpoint)
  app.use(errorHandler)

  return app
}

module.exports = createApp
