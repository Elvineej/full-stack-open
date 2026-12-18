require('dotenv').config({ quiet: true })

const createApp = require('./app')

const {
  connectDatabase,
  disconnectDatabase,
} = require('./models/person')

const PORT = Number(process.env.PORT || 3001)

const start = async () => {
  await connectDatabase(process.env.MONGODB_URI)

  const app = createApp()

  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })

  const shutdown = () => {
    server.close(async () => {
      await disconnectDatabase()
      process.exit(0)
    })
  }

  process.once('SIGINT', shutdown)
  process.once('SIGTERM', shutdown)
}

start().catch(async error => {
  console.error(`Server startup failed: ${error.name}`)
  await disconnectDatabase()
  process.exitCode = 1
})
