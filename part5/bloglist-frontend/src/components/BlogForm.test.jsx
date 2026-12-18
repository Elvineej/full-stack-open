import { describe, test, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

describe('BlogForm component', () => {
  test('5.16: submits the correct title, author and URL', async () => {
    const user = userEvent.setup()
    const createBlog = vi.fn().mockResolvedValue(true)

    const blog = {
      title: 'Learning Full Stack Development',
      author: 'Test Author',
      url: 'https://example.com/fullstack',
    }

    render(<BlogForm createBlog={createBlog} />)

    const titleInput = screen.getByRole('textbox', {
      name: /title/i,
    })

    const authorInput = screen.getByRole('textbox', {
      name: /author/i,
    })

    const urlInput = screen.getByRole('textbox', {
      name: /url/i,
    })

    // Paste complete values so this test covers form submission without
    // rendering every Material UI field once per character.
    for (const [input, value] of [
      [titleInput, blog.title],
      [authorInput, blog.author],
      [urlInput, blog.url],
    ]) {
      await user.click(input)
      await user.paste(value)
    }

    await user.click(
      screen.getByRole('button', { name: 'create' })
    )

    expect(createBlog).toHaveBeenCalledTimes(1)
    expect(createBlog).toHaveBeenCalledWith(blog)

    await waitFor(() => {
      expect(titleInput).toHaveValue('')
      expect(authorInput).toHaveValue('')
      expect(urlInput).toHaveValue('')
    })
  })
})
