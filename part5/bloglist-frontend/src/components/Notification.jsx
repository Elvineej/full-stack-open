import { Alert } from '@mui/material'

const Notification = ({ notification }) => {
  if (!notification) return null

  const isError = notification.type === 'error'

  return (
    <Alert
      severity={isError ? 'error' : 'success'}
      className={isError ? 'error' : 'success'}
      role={isError ? 'alert' : 'status'}
      sx={{ mb: 2 }}
    >
      {notification.message}
    </Alert>
  )
}

export default Notification