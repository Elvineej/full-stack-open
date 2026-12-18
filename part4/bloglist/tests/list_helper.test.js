const { describe, test } = require('node:test')
const assert = require('node:assert/strict')
const listHelper = require('../utils/list_helper')

const blogs = Object.freeze([
  Object.freeze({
    title: 'React Components',
    author: 'Ada Lovelace',
    url: 'https://example.com/components',
    likes: 7,
  }),
  Object.freeze({
    title: 'JavaScript Functions',
    author: 'Grace Hopper',
    url: 'https://example.com/functions',
    likes: 12,
  }),
  Object.freeze({
    title: 'Understanding Express',
    author: 'Ada Lovelace',
    url: 'https://example.com/express',
    likes: 10,
  }),
  Object.freeze({
    title: 'Database Design',
    author: 'Alan Turing',
    url: 'https://example.com/database',
    likes: 3,
  }),
])

describe('4.3 dummy', () => {
  test('empty list returns one', () => {
    assert.equal(listHelper.dummy([]), 1)
  })

  test('non-empty list returns one', () => {
    assert.equal(listHelper.dummy(blogs), 1)
  })
})

describe('4.4 totalLikes', () => {
  test('empty list returns zero', () => {
    assert.equal(listHelper.totalLikes([]), 0)
  })

  test('single blog returns its likes', () => {
    assert.equal(listHelper.totalLikes([blogs[0]]), 7)
  })

  test('multiple blogs sum correctly', () => {
    assert.equal(listHelper.totalLikes(blogs), 32)
  })

  test('zero likes are handled', () => {
    assert.equal(listHelper.totalLikes([{ likes: 0 }]), 0)
  })
})

describe('4.5 favoriteBlog', () => {
  test('empty list returns null', () => {
    assert.equal(listHelper.favoriteBlog([]), null)
  })

  test('single blog is returned', () => {
    assert.deepEqual(
      listHelper.favoriteBlog([blogs[0]]),
      blogs[0]
    )
  })

  test('blog with most likes is returned', () => {
    assert.deepEqual(
      listHelper.favoriteBlog(blogs),
      blogs[1]
    )
  })

  test('ties return a valid favorite', () => {
    const tied = [
      { title: 'First', likes: 9 },
      { title: 'Second', likes: 9 },
    ]

    assert.ok(tied.includes(listHelper.favoriteBlog(tied)))
  })
})

describe('4.6 mostBlogs', () => {
  test('empty list returns null', () => {
    assert.equal(listHelper.mostBlogs([]), null)
  })

  test('single blog counts as one', () => {
    assert.deepEqual(
      listHelper.mostBlogs([blogs[0]]),
      { author: 'Ada Lovelace', blogs: 1 }
    )
  })

  test('counts blogs belonging to the same author', () => {
    assert.deepEqual(
      listHelper.mostBlogs(blogs),
      { author: 'Ada Lovelace', blogs: 2 }
    )
  })

  test('handles authors tied for first place', () => {
    const tied = [
      { author: 'First' },
      { author: 'Second' },
    ]

    const result = listHelper.mostBlogs(tied)

    assert.equal(result.blogs, 1)
    assert.ok(['First', 'Second'].includes(result.author))
  })
})

describe('4.7 mostLikes', () => {
  test('empty list returns null', () => {
    assert.equal(listHelper.mostLikes([]), null)
  })

  test('single author receives correct total', () => {
    assert.deepEqual(
      listHelper.mostLikes([blogs[0]]),
      { author: 'Ada Lovelace', likes: 7 }
    )
  })

  test('aggregates likes across an authors blogs', () => {
    assert.deepEqual(
      listHelper.mostLikes(blogs),
      { author: 'Ada Lovelace', likes: 17 }
    )
  })

  test('handles authors tied for most likes', () => {
    const result = listHelper.mostLikes([
      { author: 'First', likes: 5 },
      { author: 'Second', likes: 5 },
    ])

    assert.equal(result.likes, 5)
    assert.ok(['First', 'Second'].includes(result.author))
  })

  test('handles all authors having zero likes', () => {
    const result = listHelper.mostLikes([
      { author: 'First', likes: 0 },
      { author: 'Second', likes: 0 },
    ])

    assert.equal(result.likes, 0)
    assert.ok(['First', 'Second'].includes(result.author))
  })

  test('prototype-like author names are safe', () => {
    assert.deepEqual(
      listHelper.mostLikes([
        { author: '__proto__', likes: 5 },
        { author: '__proto__', likes: 6 },
        { author: 'Other', likes: 3 },
      ]),
      { author: '__proto__', likes: 11 }
    )
  })
})
