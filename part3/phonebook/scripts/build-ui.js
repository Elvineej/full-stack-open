// Builds the Part 3 frontend and copies the bundle into this backend's
// dist/ directory, which app.js serves with express.static.
//
// Cross-platform on purpose: the course's shell version (rm -rf / cp -r)
// does not run on Windows, and this has to work both locally and on the host.

const { execSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const backendDir = path.join(__dirname, '..')
const frontendDir = path.join(backendDir, '..', 'phonebook-frontend')
const frontendDist = path.join(frontendDir, 'dist')
const backendDist = path.join(backendDir, 'dist')

if (!fs.existsSync(frontendDir)) {
  console.error(`Frontend not found at ${frontendDir}`)
  process.exit(1)
}

console.log('Building frontend...')
execSync('npm run build', { cwd: frontendDir, stdio: 'inherit' })

if (!fs.existsSync(frontendDist)) {
  console.error('Frontend build produced no dist directory')
  process.exit(1)
}

console.log(`Replacing ${backendDist}`)
fs.rmSync(backendDist, { recursive: true, force: true })
fs.cpSync(frontendDist, backendDist, { recursive: true })

console.log('Done. Backend dist/ now holds the current frontend build.')
