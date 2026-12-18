const { expect } = require('@playwright/test')

const api = 'http://127.0.0.1:3005/api'

const owner = {
  username: 'testowner',
  name: 'Test Owner',
  password: 'testpassword123',
}

const otherUser = {
  username: 'otheruser',
  name: 'Other User',
  password: 'otherpassword123',
}

async function createUser(request, user) {
  const response = await request.post(`${api}/users`, {
    data: user,
  })
  expect(response.status()).toBe(201)
}

async function resetDatabase(request) {
  const response = await request.post(`${api}/testing/reset`)
  expect(response.status()).toBe(204)
}

async function login(page, user) {
  await page.goto('/login')
  await page.getByRole('textbox', { name: /^username$/i }).fill(user.username)
  await page.getByLabel(/^password\s*\*?\s*$/i).fill(user.password)
  await page.getByRole('button', { name: 'login', exact: true }).click()
  await expect(page.getByText(`${user.name} logged in`)).toBeVisible()
}

async function createBlog(page, title, author, url) {
  await page.getByRole('link', { name: /new blog/i }).click()
  await page.getByRole('textbox', { name: /^title$/i }).fill(title)
  await page.getByRole('textbox', { name: /^author$/i }).fill(author)
  await page.getByRole('textbox', { name: /^url$/i }).fill(url)
  await page.getByRole('button', { name: 'create', exact: true }).click()

  const blog = page.locator('.blog').filter({ hasText: title })
  await expect(blog).toBeVisible()

  return blog
}

module.exports = {
  api,
  owner,
  otherUser,
  createUser,
  resetDatabase,
  login,
  createBlog,
}