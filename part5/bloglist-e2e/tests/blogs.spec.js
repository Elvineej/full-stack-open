const { test, expect } = require('@playwright/test')
const {
  owner,
  otherUser,
  createUser,
  resetDatabase,
  login,
  createBlog,
} = require('./helpers')

test.describe('Blog operations', () => {
  test.beforeEach(async ({ page, request }) => {
    await resetDatabase(request)
    await createUser(request, owner)
    await page.goto('/')
    await login(page, owner)
  })

  test('cancel discards a draft without creating a blog', async ({ page }) => {
    await page.getByRole('link', { name: /new blog/i }).click()
    await page.getByRole('textbox', { name: /^title$/i }).fill('Discard this draft')
    await page.getByRole('button', { name: 'cancel', exact: true }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByText('No blogs available.')).toBeVisible()
    await page.getByRole('link', { name: /new blog/i }).click()
    await expect(page.getByRole('textbox', { name: /^title$/i })).toHaveValue('')
  })

  test('5.19: a new blog can be created', async ({ page }) => {
    const blog = await createBlog(
      page,
      'Testing React applications',
      'Test Author',
      'https://example.com/react'
    )

    await expect(blog).toContainText('Test Author')
    await page.reload()
    await expect(blog).toBeVisible()
  })

  test.describe('When a blog exists', () => {
    test.beforeEach(async ({ page }) => {
      await createBlog(
        page,
        'Existing test blog',
        'Test Author',
        'https://example.com/blog'
      )
    })

    test('5.20: a blog can be liked', async ({ page }) => {
      const blog = page.locator('.blog').filter({
        hasText: 'Existing test blog',
      })

      await blog.getByRole('link', { name: 'Existing test blog', exact: true }).click()
      await expect(page).toHaveURL(/\/blogs\/[^/]+$/)
      await expect(blog.locator('.blog-likes'))
        .toContainText('likes 0')

      await blog.getByRole('button', {
        name: 'like',
        exact: true,
      }).click()

      await expect(blog.locator('.blog-likes'))
        .toContainText('likes 1')
      await expect(blog.locator('.blog-owner')).toHaveText(`added by ${owner.name}`)

      const detailUrl = page.url()
      await page.reload()
      await expect(page).toHaveURL(detailUrl)
      await expect(blog.locator('.blog-likes'))
        .toContainText('likes 1')
    })

    test('5.21: creator can delete a blog', async ({ page }) => {
      const blog = page.locator('.blog').filter({
        hasText: 'Existing test blog',
      })

      await blog.getByRole('link', { name: 'Existing test blog', exact: true }).click()
      await expect(page).toHaveURL(/\/blogs\/[^/]+$/)

      page.once('dialog', dialog => dialog.accept())

      await blog.getByRole('button', {
        name: 'remove',
      }).click()

      await expect(page).toHaveURL(/\/$/)
      await expect(page.getByText('No blogs available.')).toBeVisible()
      await expect(blog).toHaveCount(0)

      await page.reload()

      await expect(page.getByText('Loading blogs...'))
        .toHaveCount(0)

      await expect(page).toHaveURL(/\/$/)
      await expect(page.getByText('No blogs available.')).toBeVisible()
      await expect(blog).toHaveCount(0)
    })

    test('5.22: only creator sees remove button', async ({
      page,
      request,
    }) => {
      const blog = page.locator('.blog').filter({
        hasText: 'Existing test blog',
      })

      await blog.getByRole('link', { name: 'Existing test blog', exact: true }).click()
      await expect(page).toHaveURL(/\/blogs\/[^/]+$/)

      await expect(blog.getByRole('button', {
        name: 'remove',
      })).toBeVisible()

      await createUser(request, otherUser)

      await page.getByRole('button', {
        name: 'logout',
      }).click()

      await expect(page).toHaveURL(/\/$/)
      await page.reload()
      await expect(page.getByRole('link', { name: 'login', exact: true })).toBeVisible()
      await blog.getByRole('link', { name: 'Existing test blog', exact: true }).click()
      await expect(blog.locator('.blog-likes')).toHaveText('likes 0')
      await expect(blog.getByRole('button')).toHaveCount(0)
      await page.goto('/create')
      await expect(page).toHaveURL(/\/login$/)

      await login(page, otherUser)

      await expect(blog).toBeVisible()
      await blog.getByRole('link', { name: 'Existing test blog', exact: true }).click()
      await expect(page).toHaveURL(/\/blogs\/[^/]+$/)

      await expect(blog.getByRole('button', {
        name: 'remove',
      })).toHaveCount(0)

      await expect(blog.getByRole('button', {
        name: 'like',
        exact: true,
      })).toBeVisible()
    })
  })
})
