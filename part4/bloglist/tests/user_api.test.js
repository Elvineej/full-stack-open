const { test, before, beforeEach, after } = require('node:test')
const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const supertest = require('supertest')

const app = require('../app')
const User = require('../models/user')
const config = require('../utils/config')

const api = supertest(app)

const dbName = `fso_users_test_${randomUUID().replace(/-/g, '')}`

const validUser = {
  username: 'testuser',
  name: 'Test User',
  password: 'test-password-123',
}

before(async () => {
  assert.equal(process.env.NODE_ENV, 'test')
  assert.ok(config.MONGODB_URI, 'TEST_MONGODB_URI is required')

  await mongoose.connect(config.MONGODB_URI, {
    dbName,
    family: 4,
    serverSelectionTimeoutMS: 5000,
  })

  assert.equal(mongoose.connection.name, dbName)

  await User.init()
})

beforeEach(async () => {
  assert.equal(mongoose.connection.name, dbName)
  await User.deleteMany({})
})

// Exercise 4.15

test('a valid user can be created', async () => {
  const { body } = await api
    .post('/api/users')
    .send(validUser)
    .expect(201)

  assert.equal(body.username, validUser.username)
  assert.equal(body.name, validUser.name)
  assert.ok(body.id)
  assert.deepEqual(body.blogs, [])

  assert.equal(Object.hasOwn(body, 'password'), false)
  assert.equal(Object.hasOwn(body, 'passwordHash'), false)

  assert.equal(await User.countDocuments(), 1)
})

test('passwords are securely hashed before storage', async () => {
  await api.post('/api/users').send(validUser).expect(201)

  const storedUser = await User.findOne({
    username: validUser.username,
  })

  assert.ok(storedUser.passwordHash)
  assert.notEqual(storedUser.passwordHash, validUser.password)

  assert.equal(
    await bcrypt.compare(
      validUser.password,
      storedUser.passwordHash
    ),
    true
  )
})

test('GET returns users without exposing passwords', async () => {
  await api.post('/api/users').send(validUser).expect(201)

  const { body } = await api
    .get('/api/users')
    .expect(200)
    .expect('Content-Type', /application\/json/)

  assert.equal(body.length, 1)
  assert.equal(body[0].username, validUser.username)

  assert.equal(Object.hasOwn(body[0], 'passwordHash'), false)
  assert.equal(Object.hasOwn(body[0], 'password'), false)
  assert.equal(Object.hasOwn(body[0], '_id'), false)
})

// Exercise 4.16

for (const field of ['username', 'password']) {
  test(`missing ${field} returns 400`, async () => {
    const payload = { ...validUser }
    delete payload[field]

    await api.post('/api/users').send(payload).expect(400)

    assert.equal(await User.countDocuments(), 0)
  })

  test(`short ${field} returns 400`, async () => {
    await api.post('/api/users')
      .send({ ...validUser, [field]: 'ab' })
      .expect(400)

    assert.equal(await User.countDocuments(), 0)
  })

  test(`non-string ${field} returns 400`, async () => {
    await api.post('/api/users')
      .send({ ...validUser, [field]: { invalid: true } })
      .expect(400)

    assert.equal(await User.countDocuments(), 0)
  })
}

test('duplicate usernames are rejected', async () => {
  await api.post('/api/users').send(validUser).expect(201)

  const { body } = await api.post('/api/users')
    .send(validUser)
    .expect(400)

  assert.match(body.error, /unique/i)
  assert.equal(await User.countDocuments(), 1)
})

test('concurrent duplicate usernames cannot both succeed', async () => {
  const responses = await Promise.all([
    api.post('/api/users').send(validUser),
    api.post('/api/users').send(validUser),
  ])

  assert.deepEqual(
    responses.map(response => response.status).sort(),
    [201, 400]
  )

  assert.equal(await User.countDocuments(), 1)
})

test('whitespace-only usernames are rejected', async () => {
  await api.post('/api/users')
    .send({ ...validUser, username: '   ' })
    .expect(400)

  assert.equal(await User.countDocuments(), 0)
})

test('passwords exceeding the bcrypt byte limit are rejected', async () => {
  await api.post('/api/users')
    .send({ ...validUser, password: 'a'.repeat(73) })
    .expect(400)

  assert.equal(await User.countDocuments(), 0)
})

after(async () => {
  try {
    if (
      mongoose.connection.readyState === 1 &&
      mongoose.connection.name === dbName
    ) {
      await mongoose.connection.dropDatabase()
    }
  } finally {
    await mongoose.disconnect()
  }
})