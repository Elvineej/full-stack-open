const { test } = require('node:test')
const assert = require('node:assert/strict')
const { once } = require('node:events')
const { randomUUID } = require('node:crypto')
const createApp = require('../app')
const {
  Person,
  connectDatabase,
  disconnectDatabase,
} = require('../models/person')

test('MongoDB phonebook API and logging regression', async t => {
  const database = `fso_regression_${randomUUID().replaceAll('-', '')}`
  const uri = `mongodb://127.0.0.1:27018/${database}`
  const logs = []
  let server

  await connectDatabase(uri)

  t.after(async () => {
    try {
      if (server) {
        await new Promise((resolve, reject) => {
          server.close(error => error ? reject(error) : resolve())
        })
      }

      // Remove only fixtures belonging to this unique test database.
      await Person.deleteMany({})
    } finally {
      await disconnectDatabase()
    }
  })

  const fixtures = await Person.create([
    { name: 'Arto Hellas', number: '040-1234567' },
    { name: 'Ada Lovelace', number: '09-1234567' },
    { name: 'Dan Abramov', number: '045-1234567' },
    { name: 'Mary Poppendieck', number: '050-1234567' },
  ])

  const originalIds = fixtures.map(person => person.id).sort()

  server = createApp({
    logStream: {
      write: message => logs.push(message),
    },
  }).listen(0, '127.0.0.1')

  await once(server, 'listening')

  const baseUrl = `http://127.0.0.1:${server.address().port}`

  const request = async (path, method = 'GET', body) => {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })

    const text = await response.text()
    let data = text

    try {
      data = JSON.parse(text)
    } catch {
      // HTML and empty responses are valid for some endpoints.
    }

    return { status: response.status, data }
  }

  let createdId

  await t.test('List initial contacts', async () => {
    const result = await request('/api/persons')
    assert.equal(result.status, 200)
    assert.equal(result.data.length, 4)
    assert.deepEqual(
      result.data.map(person => person.id).sort(),
      originalIds
    )
  })

  await t.test('Information includes count and date', async () => {
    const result = await request('/info')
    assert.equal(result.status, 200)
    assert.match(result.data, /Phonebook has info for 4 people/)
    assert.ok(result.data.includes(String(new Date().getFullYear())))
  })

  await t.test('Retrieve individual contact', async () => {
    const result = await request(`/api/persons/${fixtures[0].id}`)
    assert.equal(result.status, 200)
    assert.equal(result.data.name, 'Arto Hellas')
    assert.equal(result.data._id, undefined)
    assert.equal(result.data.__v, undefined)
  })

  await t.test('Unknown valid ID returns 404', async () => {
    const result = await request(
      '/api/persons/507f1f77bcf86cd799439011'
    )
    assert.equal(result.status, 404)
  })

  await t.test('Malformed ID returns 400', async () => {
    const result = await request('/api/persons/invalid-id')
    assert.equal(result.status, 400)
    assert.equal(result.data.error, 'malformatted id')
  })

  await t.test('Create a contact with a unique ID', async () => {
    const result = await request('/api/persons', 'POST', {
      name: 'Regression Test',
      number: '040-9876543',
    })

    assert.equal(result.status, 201)
    assert.equal(typeof result.data.id, 'string')
    assert.ok(!originalIds.includes(result.data.id))

    createdId = result.data.id

    const stored = await Person.findById(createdId)
    assert.equal(stored.name, 'Regression Test')
    assert.equal(stored.number, '040-9876543')
  })

  await t.test('Retrieve newly created contact', async () => {
    const result = await request(`/api/persons/${createdId}`)
    assert.equal(result.status, 200)
    assert.equal(result.data.name, 'Regression Test')
  })

  await t.test('Information count updates', async () => {
    const result = await request('/info')
    assert.match(result.data, /Phonebook has info for 5 people/)
  })

  await t.test('Reject missing name', async () => {
    const result = await request('/api/persons', 'POST', {
      number: '040-1234567',
    })
    assert.equal(result.status, 400)
    assert.equal(result.data.error, 'name missing')
  })

  await t.test('Reject missing number', async () => {
    const result = await request('/api/persons', 'POST', {
      name: 'Missing Number',
    })
    assert.equal(result.status, 400)
    assert.equal(result.data.error, 'number missing')
  })

  await t.test('Reject duplicate names', async () => {
    const result = await request('/api/persons', 'POST', {
      name: 'Arto Hellas',
      number: '040-9876543',
    })
    assert.equal(result.status, 400)
    assert.equal(result.data.error, 'name must be unique')
  })

  await t.test('Reject whitespace-only names', async () => {
    const result = await request('/api/persons', 'POST', {
      name: '   ',
      number: '040-9876543',
    })
    assert.equal(result.status, 400)
  })

  await t.test('Reject names shorter than three characters', async () => {
    const result = await request('/api/persons', 'POST', {
      name: 'Al',
      number: '040-9876543',
    })
    assert.equal(result.status, 400)
    assert.match(result.data.error, /at least 3 characters/)
  })

  for (const number of [
    '1234556',
    '1-22334455',
    '10-22-334455',
    '040-12',
    '040-abcdef',
    '040-123456x',
  ]) {
    await t.test(`Reject invalid number ${number}`, async () => {
      const result = await request('/api/persons', 'POST', {
        name: 'Invalid Contact',
        number,
      })
      assert.equal(result.status, 400)
      assert.equal(typeof result.data.error, 'string')
    })
  }

  await t.test('Update an existing contact', async () => {
    const result = await request(
      `/api/persons/${createdId}`,
      'PUT',
      { number: '09-1234556' }
    )

    assert.equal(result.status, 200)
    assert.equal(result.data.id, createdId)
    assert.equal(result.data.number, '09-1234556')
  })

  await t.test('Reject invalid updates', async () => {
    const result = await request(
      `/api/persons/${createdId}`,
      'PUT',
      { number: '12345678' }
    )

    assert.equal(result.status, 400)

    const stored = await Person.findById(createdId)
    assert.equal(stored.number, '09-1234556')
  })

  await t.test('Reject updates to unknown contacts', async () => {
    const result = await request(
      '/api/persons/507f1f77bcf86cd799439011',
      'PUT',
      { number: '040-1234567' }
    )
    assert.equal(result.status, 404)
  })

  await t.test('Reject malformed JSON', async () => {
    const response = await fetch(`${baseUrl}/api/persons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"name":',
    })

    assert.equal(response.status, 400)
    assert.equal((await response.json()).error, 'invalid JSON')
  })

  await t.test('Unknown endpoint returns 404', async () => {
    const result = await request('/invalid-endpoint')
    assert.equal(result.status, 404)
  })

  await t.test('Data persists across database connections', async () => {
    await disconnectDatabase()
    await connectDatabase(uri)

    const result = await request(`/api/persons/${createdId}`)
    assert.equal(result.status, 200)
    assert.equal(result.data.number, '09-1234556')
  })

  await t.test('Delete contact from database', async () => {
    const result = await request(
      `/api/persons/${createdId}`,
      'DELETE'
    )

    assert.equal(result.status, 204)
    assert.equal(result.data, '')
    assert.equal(await Person.findById(createdId), null)

    const deleted = await request(`/api/persons/${createdId}`)
    assert.equal(deleted.status, 404)
  })

  await t.test('Preserve original contacts', async () => {
    const result = await request('/api/persons')
    assert.equal(result.data.length, 4)
    assert.deepEqual(
      result.data.map(person => person.id).sort(),
      originalIds
    )
  })

  await t.test('Morgan logs request method and status', () => {
    assert.ok(
      logs.some(message =>
        message.includes('GET /api/persons 200')
      )
    )
  })

  await t.test('Morgan logs POST request body', () => {
    const log = logs.find(message =>
      message.includes('POST /api/persons 201')
    )

    assert.ok(log)

    const expectedBody = {
      name: 'Regression Test',
      number: '040-9876543',
    }

    const rawBody = JSON.stringify(expectedBody)
    const escapedBody = JSON.stringify(rawBody).slice(1, -1)

    const bodyStart = log.indexOf('{')
    assert.ok(bodyStart >= 0)

    const actualBody = log.slice(bodyStart).trim()
    assert.equal(actualBody, escapedBody)

    const decoded = JSON.parse('"' + actualBody + '"')
    assert.deepEqual(JSON.parse(decoded), expectedBody)
  })
})
