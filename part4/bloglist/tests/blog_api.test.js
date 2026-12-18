const { test, before, beforeEach, after } = require('node:test')
const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')
const config = require('../utils/config')

const api = supertest(app)

let owner
let authorization

const credentials = {
  username: 'blogowner',
  name: 'Blog Owner',
  password: 'test-password-123',
}
const dbName = `fso_bloglist_test_${randomUUID().replace(/-/g, '')}`

const initialBlogs = [
  {
    title: 'React patterns',
    author: 'Michael Chan',
    url: 'https://example.com/react',
    likes: 7,
  },
  {
    title: 'Canonical string reduction',
    author: 'Edsger W. Dijkstra',
    url: 'https://example.com/reduction',
    likes: 12,
  },
]

const newBlog = {
  title: 'Testing Express applications',
  author: 'Test Author',
  url: 'https://example.com/testing',
  likes: 4,
}

const serializeBlog = async blog =>
  JSON.parse(JSON.stringify(
    await blog.populate('user', { username: 1, name: 1 })
  ))

const getBlog = async () => serializeBlog(await Blog.findOne({}))

before(async () => {
  assert.equal(process.env.NODE_ENV, 'test')
  assert.ok(config.MONGODB_URI, 'TEST_MONGODB_URI is required')
  assert.ok(config.SECRET, 'SECRET is required')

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
  await Blog.deleteMany({})
  await User.deleteMany({})

  owner = (
    await api.post('/api/users')
      .send(credentials)
      .expect(201)
  ).body

  const login = await api.post('/api/login')
    .send(credentials)
    .expect(200)

  authorization = 'Bearer ' + login.body.token

  const blogs = await Blog.insertMany(
    initialBlogs.map(blog => ({ ...blog, user: owner.id }))
  )

  await User.updateOne(
    { _id: owner.id },
    { $set: { blogs: blogs.map(blog => blog._id) } }
  )
})

// Exercise 4.8
test('GET returns all blogs as JSON', async () => {
  const { body } = await api.get('/api/blogs')
    .expect(200)
    .expect('Content-Type', /application\/json/)

  assert.equal(body.length, initialBlogs.length)
  assert.deepEqual(
    body.map(blog => blog.title).sort(),
    initialBlogs.map(blog => blog.title).sort()
  )
})

// Exercise 4.9
test('blogs expose id instead of _id', async () => {
  const { body } = await api.get('/api/blogs').expect(200)

  for (const blog of body) {
    assert.equal(typeof blog.id, 'string')
    assert.ok(mongoose.isValidObjectId(blog.id))
    assert.equal(Object.hasOwn(blog, '_id'), false)
    assert.equal(Object.hasOwn(blog, '__v'), false)
  }
})

// Exercise 4.10
test('POST creates and persists a blog', async () => {
  const { body } = await api.post('/api/blogs').set('Authorization', authorization)
    .send(newBlog)
    .expect(201)
    .expect('Content-Type', /application\/json/)

  assert.equal(await Blog.countDocuments(), initialBlogs.length + 1)

  const saved = await Blog.findById(body.id)
  assert.ok(saved)
  assert.equal(body.user.id, owner.id)
  assert.equal(body.user.username, credentials.username)
  assert.equal(saved.user.toString(), owner.id)
  assert.deepEqual(await serializeBlog(saved), { ...newBlog, id: body.id, user: body.user })
})

// Exercise 4.11
test('omitted likes default to zero', async () => {
  const { likes, ...payload } = newBlog
  const { body } = await api.post('/api/blogs').set('Authorization', authorization)
    .send(payload)
    .expect(201)

  assert.equal(body.likes, 0)
  assert.equal((await Blog.findById(body.id)).likes, 0)
})

// Exercise 4.12
for (const field of ['title', 'url']) {
  test(`missing ${field} returns 400`, async () => {
    const payload = { ...newBlog }
    delete payload[field]

    await api.post('/api/blogs').set('Authorization', authorization).send(payload).expect(400)
    assert.equal(await Blog.countDocuments(), initialBlogs.length)
  })

  test(`blank ${field} returns 400`, async () => {
    await api.post('/api/blogs').set('Authorization', authorization)
      .send({ ...newBlog, [field]: '   ' })
      .expect(400)

    assert.equal(await Blog.countDocuments(), initialBlogs.length)
  })
}

// Exercise 4.13
test('DELETE removes an existing blog', async () => {
  const original = await getBlog()

  await api.delete(`/api/blogs/${original.id}`).set('Authorization', authorization).expect(204)

  assert.equal(await Blog.findById(original.id), null)
  assert.equal(await Blog.countDocuments(), initialBlogs.length - 1)
})

test('DELETE returns 404 for nonexistent blogs', async () => {
  const id = new mongoose.Types.ObjectId()
  await api.delete(`/api/blogs/${id}`).set('Authorization', authorization).expect(404)
  assert.equal(await Blog.countDocuments(), initialBlogs.length)
})

test('DELETE rejects malformed identifiers', async () => {
  await api.delete('/api/blogs/invalid-id').set('Authorization', authorization).expect(400)
  assert.equal(await Blog.countDocuments(), initialBlogs.length)
})

// Exercise 4.14
test('PUT updates likes without changing other fields', async () => {
  const original = await getBlog()

  const { body } = await api.put(`/api/blogs/${original.id}`)
    .set('Authorization', authorization)
    .send({ likes: 99 })
    .expect(200)

  assert.deepEqual(body, { ...original, likes: 99 })

  const saved = await Blog.findById(original.id)
  assert.deepEqual(await serializeBlog(saved), body)
  assert.equal(await Blog.countDocuments(), initialBlogs.length)
})

test('PUT updates all supported fields', async () => {
  const original = await getBlog()

  const { body } = await api.put(`/api/blogs/${original.id}`)
    .set('Authorization', authorization)
    .send(newBlog)
    .expect(200)

  assert.deepEqual(body, { ...newBlog, id: original.id, user: original.user })

  const saved = await Blog.findById(original.id)
  assert.deepEqual(await serializeBlog(saved), body)
})

test('invalid PUT does not modify the stored blog', async () => {
  const original = await getBlog()

  await api.put(`/api/blogs/${original.id}`)
    .set('Authorization', authorization)
    .send({ title: '' })
    .expect(400)

  const saved = await Blog.findById(original.id)
  assert.deepEqual(await serializeBlog(saved), original)
})

test('PUT returns 404 for nonexistent blogs', async () => {
  const id = new mongoose.Types.ObjectId()

  await api.put(`/api/blogs/${id}`)
    .set('Authorization', authorization)
    .send({ likes: 20 })
    .expect(404)
})

test('PUT rejects malformed identifiers', async () => {
  await api.put('/api/blogs/invalid-id')
    .set('Authorization', authorization)
    .send({ likes: 20 })
    .expect(400)
})

test('malformed JSON returns 400', async () => {
  await api.post('/api/blogs').set('Authorization', authorization)
    .set('Content-Type', 'application/json')
    .send('{"title":')
    .expect(400)

  assert.equal(await Blog.countDocuments(), initialBlogs.length)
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
