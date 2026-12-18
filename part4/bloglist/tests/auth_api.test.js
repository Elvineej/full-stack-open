const { test, before, beforeEach, after } = require('node:test')
const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const mongoose = require('mongoose')
const jwt = require('jsonwebtoken')
const supertest = require('supertest')
const app = require('../app')
const User = require('../models/user')
const Blog = require('../models/blog')
const config = require('../utils/config')

const api = supertest(app)
const dbName = `fso_auth_test_${randomUUID().replace(/-/g, '')}`
const credentials = { username: 'owner', name: 'Blog Owner', password: 'test-password-123' }
const payload = { title: 'Authentication test', author: 'Author', url: 'https://example.com/blog', likes: 5 }
let owner
let token

const createUser = async data => (await api.post('/api/users').send(data).expect(201)).body
const login = async data => (await api.post('/api/login').send(data).expect(200)).body
const createBlog = async () => (await api.post('/api/blogs').set('Authorization', `Bearer ${token}`).send(payload).expect(201)).body

before(async () => {
  assert.equal(process.env.NODE_ENV, 'test')
  assert.ok(config.MONGODB_URI)
  assert.ok(config.SECRET)
  await mongoose.connect(config.MONGODB_URI, { dbName, family: 4, serverSelectionTimeoutMS: 5000 })
  assert.equal(mongoose.connection.name, dbName)
  await User.init()
})

beforeEach(async () => {
  assert.equal(mongoose.connection.name, dbName)
  await Blog.deleteMany({})
  await User.deleteMany({})
  owner = await createUser(credentials)
  token = (await login(credentials)).token
})

// Exercise 4.17

test('blog and user relationships are populated', async () => {
  const blog = await createBlog()
  const { body: blogs } = await api.get('/api/blogs').expect(200)
  const { body: users } = await api.get('/api/users').expect(200)
  assert.equal(blogs[0].user.id, owner.id)
  assert.equal(blogs[0].user.username, credentials.username)
  assert.equal(Object.hasOwn(blogs[0].user, 'passwordHash'), false)
  assert.equal(users[0].blogs[0].id, blog.id)
  assert.equal(users[0].blogs[0].title, payload.title)
})

// Exercise 4.18

test('successful login returns a valid signed token', async () => {
  const result = await login(credentials)
  const decoded = jwt.verify(result.token, config.SECRET, { algorithms: ['HS256'] })
  assert.equal(decoded.id, owner.id)
  assert.equal(result.username, credentials.username)
  assert.equal(result.name, credentials.name)
  assert.ok(decoded.exp > decoded.iat)
  assert.equal(Object.hasOwn(result, 'passwordHash'), false)
})

test('incorrect credentials return 401', async () => {
  await api.post('/api/login').send({ ...credentials, password: 'incorrect' }).expect(401)
  await api.post('/api/login').send({ ...credentials, username: 'unknown' }).expect(401)
  await api.post('/api/login').send({ username: { $ne: null } }).expect(401)
})

// Exercises 4.19-4.20

test('authenticated creation records the actual token owner', async () => {
  const other = await createUser({ ...credentials, username: 'anotheruser' })
  const { body } = await api.post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send({ ...payload, user: other.id })
    .expect(201)
  const saved = await Blog.findById(body.id)
  assert.equal(saved.user.toString(), owner.id)
  const storedOwner = await User.findById(owner.id)
  assert.ok(storedOwner.blogs.some(id => id.toString() === body.id))
  assert.equal((await User.findById(other.id)).blogs.length, 0)
})

test('invalid and expired tokens are rejected', async () => {
  const expired = jwt.sign({ id: owner.id }, config.SECRET, { expiresIn: -1 })
  const forged = jwt.sign({ id: owner.id }, randomUUID())
  for (const invalid of ['invalid-token', expired, forged]) {
    await api.post('/api/blogs').set('Authorization', `Bearer ${invalid}`).send(payload).expect(401)
  }
  assert.equal(await Blog.countDocuments(), 0)
})

test('tokens belonging to deleted users are rejected', async () => {
  await User.deleteOne({ _id: owner.id })
  await api.post('/api/blogs').set('Authorization', `Bearer ${token}`).send(payload).expect(401)
  assert.equal(await Blog.countDocuments(), 0)
})

// Exercises 4.21-4.22

test('only the creator can delete a blog', async () => {
  const blog = await createBlog()
  const other = { ...credentials, username: 'anotheruser' }
  await createUser(other)
  const otherToken = (await login(other)).token
  await api.delete(`/api/blogs/${blog.id}`).expect(401)
  await api.delete(`/api/blogs/${blog.id}`).set('Authorization', `Bearer ${otherToken}`).expect(403)
  assert.ok(await Blog.findById(blog.id))
  await api.delete(`/api/blogs/${blog.id}`).set('Authorization', `Bearer ${token}`).expect(204)
  assert.equal(await Blog.findById(blog.id), null)
  assert.equal((await User.findById(owner.id)).blogs.length, 0)
})

test('only signed-in users can like a blog and the creator stays the same', async () => {
  const blog = await createBlog()
  const url = `/api/blogs/${blog.id}`
  const likes = blog.likes + 1

  await api.put(url).send({ likes }).expect(401)
  assert.equal((await Blog.findById(blog.id)).likes, blog.likes)

  const reader = { ...credentials, username: 'reader' }
  await createUser(reader)
  const readerToken = (await login(reader)).token
  const { body } = await api.put(url)
    .set('Authorization', `Bearer ${readerToken}`)
    .send({ likes })
    .expect(200)

  assert.equal(body.likes, likes)
  assert.equal(body.user.id, owner.id)
  assert.equal(body.user.name, owner.name)
})

test('GET remains accessible without authentication', async () => {
  await createBlog()
  const { body } = await api.get('/api/blogs').expect(200)
  assert.equal(body.length, 1)
})

// Exercise 4.23

test('creating a blog without a token returns 401', async () => {
  await api.post('/api/blogs').send(payload).expect(401)
  assert.equal(await Blog.countDocuments(), 0)
})

after(async () => {
  try {
    if (mongoose.connection.readyState === 1 && mongoose.connection.name === dbName) {
      await mongoose.connection.dropDatabase()
    }
  } finally {
    await mongoose.disconnect()
  }
})
