import { describe, test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

const blog = {
  id: 'blog-test-1',
  title: 'Testing React Applications',
  author: 'Ada Author',
  url: 'https://example.com/react-testing',
  likes: 7,
  user: {
    username: 'testuser',
    name: 'Test User',
  },
}

const otherUser = {
  username: 'otheruser',
  name: 'Other User',
}

const renderBlog = (user = null) => {
  const onLike = vi.fn()
  const onRemove = vi.fn()

  render(
    <Blog
      blog={blog}
      user={user}
      onLike={onLike}
      onRemove={onRemove}
    />
  )

  return { onLike, onRemove }
}

describe('Routed single blog view', () => {
  test('5.27: anonymous users see blog information but no action buttons', () => {
    renderBlog()

    expect(screen.getByRole('heading', {
      name: blog.title,
    })).toBeVisible()

    expect(screen.getByText(blog.author)).toBeVisible()
    expect(screen.getByText(blog.url)).toBeVisible()
    expect(screen.getByText(`likes ${blog.likes}`)).toBeVisible()
    expect(screen.getByText('added by Test User')).toBeVisible()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  test('5.27: authenticated non-owners can like but cannot delete', async () => {
    const user = userEvent.setup()
    const { onLike } = renderBlog(otherUser)

    const likeButton = screen.getByRole('button', {
      name: 'like',
      exact: true,
    })

    expect(likeButton).toBeVisible()

    expect(screen.queryByRole('button', {
      name: 'remove',
    })).not.toBeInTheDocument()

    await user.click(likeButton)
    await user.click(likeButton)

    expect(onLike).toHaveBeenCalledTimes(2)
    expect(onLike).toHaveBeenNthCalledWith(1, blog)
    expect(onLike).toHaveBeenNthCalledWith(2, blog)
  })

  test('5.27: the blog owner can like and delete', async () => {
    const user = userEvent.setup()
    const { onLike, onRemove } = renderBlog(blog.user)

    const likeButton = screen.getByRole('button', {
      name: 'like',
      exact: true,
    })

    const removeButton = screen.getByRole('button', {
      name: 'remove',
    })

    expect(likeButton).toBeVisible()
    expect(removeButton).toBeVisible()

    await user.click(likeButton)
    await user.click(removeButton)

    expect(onLike).toHaveBeenCalledExactlyOnceWith(blog)
    expect(onRemove).toHaveBeenCalledExactlyOnceWith(blog)
  })
})