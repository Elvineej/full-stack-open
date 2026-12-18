import { AppBar, Toolbar, Button, Typography, Box } from '@mui/material'
import { Link } from 'react-router-dom'

const Navigation = ({ user, onLogout, busy }) => (
  <AppBar position="static" sx={{ mb: 3 }}>
    <Toolbar component="nav" sx={{ flexWrap: 'wrap', gap: 1 }}>
      <Button color="inherit" component={Link} to="/">
        blogs
      </Button>

      {user ? (
        <>
          <Button color="inherit" component={Link} to="/create">
            new blog
          </Button>

          <Box sx={{ flexGrow: 1 }} />

          <Typography variant="body2">
            {user.name || user.username} logged in
          </Typography>

          <Button
            color="inherit"
            onClick={onLogout}
            disabled={busy}
          >
            logout
          </Button>
        </>
      ) : (
        <Button color="inherit" component={Link} to="/login">
          login
        </Button>
      )}
    </Toolbar>
  </AppBar>
)

export default Navigation