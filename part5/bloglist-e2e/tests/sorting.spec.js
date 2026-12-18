const { test, expect } = require('@playwright/test')
const {
  owner,
  createUser,
  resetDatabase,
  login,
  createBlog,
} = require('./helpers')

test('5.23: blogs are sorted by descending likes', async ({
  page,
  request,
}) => {
  await resetDatabase(request)
  await createUser(request, owner)
  await page.goto('/')
  await login(page, owner)

  const first = await createBlog(
    page,
    'First blog',
    'Author A',
    'https://example.com/first'
  )

  const second = await createBlog(
    page,
    'Second blog',
    'Author B',
    'https://example.com/second'
  )

  const third = await createBlog(
    page,
    'Third blog',
    'Author C',
    'https://example.com/third'
  )

  for (const [blog, totalLikes] of [
    [first, 1],
    [second, 3],
    [third, 2],
  ]) {
    await blog.getByRole('link').click()
    await expect(page).toHaveURL(/\/blogs\/[^/]+$/)

    const details = page.locator('.blog')
    await expect(details.locator('.blog-likes'))
      .toHaveText('likes 0')

    for (let count = 1; count <= totalLikes; count++) {
      await details.getByRole('button', {
        name: 'like',
        exact: true,
      }).click()

      await expect(details.locator('.blog-likes'))
        .toHaveText(`likes ${count}`)
    }

    await page.getByRole('navigation')
      .getByRole('link', { name: 'blogs', exact: true })
      .click()

    await expect(page).toHaveURL(/\/$/)
  }

  const verifyOrder = async () => {
    const rows = page.locator('tbody tr.blog')

    await expect(rows).toHaveCount(3)

    await expect(rows.getByRole('link')).toHaveText([
      'Second blog',
      'Third blog',
      'First blog',
    ])

    await expect(rows.locator('td:nth-child(2)')).toHaveText([
      'Author B',
      'Author C',
      'Author A',
    ])

    await expect(rows.locator('td:nth-child(3)')).toHaveText([
      '3',
      '2',
      '1',
    ])
  }

  await verifyOrder()
  await page.reload()
  await verifyOrder()
})