const mongoose = require('mongoose')
const app = require('./app')
const config = require('./utils/config')
const logger = require('./utils/logger')

async function start() {
  if (!config.MONGODB_URI) {
    throw new Error('MongoDB connection URI is not configured')
  }

  await mongoose.connect(config.MONGODB_URI, {
    family: 4,
    serverSelectionTimeoutMS: 5000,
  })

  logger.info('Connected to MongoDB')

  app.listen(config.PORT, () => {
    logger.info(`Server running on port ${config.PORT}`)
  })
}

start().catch(error => {
  logger.error(error.message)
  process.exitCode = 1
})
