const { test, expect } = require('@playwright/test')
const {
  owner,
  createUser,
  resetDatabase,
  login,
} = require('./helpers')

test.describe('Blog application authentication', () => {
  test.beforeEach(async ({ page, request }) => {
    await resetDatabase(request)
    await createUser(request, owner)
    await page.goto('/login')
  })

  test('5.17: login form is shown', async ({ page }) => {
    await expect(page.getByRole('heading', {
      name: 'Log in to application',
    })).toBeVisible()

    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()

    await expect(page.getByRole('button', {
      name: 'login',
      exact: true,
    })).toBeVisible()
  })

  test('5.18: login succeeds with correct credentials', async ({ page }) => {
    await login(page, owner)

    await expect(page.getByRole('button', {
      name: 'logout',
    })).toBeVisible()
  })

  test('5.18: login fails with incorrect credentials', async ({ page }) => {
    await page.getByLabel('username').fill(owner.username)
    await page.getByLabel('password').fill('incorrect-password')

    await page.getByRole('button', {
      name: 'login',
      exact: true,
    }).click()

    await expect(page.getByRole('alert')).toHaveText(
      'invalid username or password'
    )

    await expect(page.getByRole('button', {
      name: 'logout',
    })).toHaveCount(0)
  })
})