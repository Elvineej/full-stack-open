import { useState, useImperativeHandle } from 'react'

const Togglable = ({ buttonLabel, children, ref }) => {
  const [visible, setVisible] = useState(false)

  useImperativeHandle(ref, () => ({
    toggleVisibility: () => setVisible(current => !current),
    hide: () => setVisible(false),
  }), [])

  if (!visible) {
    return (
      <button type="button" onClick={() => setVisible(true)}>
        {buttonLabel}
      </button>
    )
  }

  return (
    <div>
      {children}
      <button type="button" onClick={() => setVisible(false)}>
        cancel
      </button>
    </div>
  )
}

export default Togglable
