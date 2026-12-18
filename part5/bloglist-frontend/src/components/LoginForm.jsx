import { Button, Paper, Stack, TextField, Typography } from '@mui/material'

const LoginForm = ({
  username,
  password,
  setUsername,
  setPassword,
  onSubmit,
  busy,
}) => (
  <Paper
    variant="outlined"
    sx={{ p: 3, maxWidth: 480, mx: 'auto' }}
  >
    <Typography variant="h5" component="h2" gutterBottom>
      Log in to application
    </Typography>

    <Stack component="form" spacing={2} onSubmit={onSubmit}>
      <TextField
        id="login-username"
        label="username"
        name="username"
        autoComplete="username"
        value={username}
        onChange={event => setUsername(event.target.value)}
        disabled={busy}
        required
        fullWidth
      />

      <TextField
        id="login-password"
        label="password"
        name="password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={event => setPassword(event.target.value)}
        disabled={busy}
        required
        fullWidth
      />

      <Button type="submit" variant="contained" disabled={busy}>
        login
      </Button>
    </Stack>
  </Paper>
)

export default LoginForm