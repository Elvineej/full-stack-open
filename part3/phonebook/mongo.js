require('dotenv').config({ quiet: true })

const {
  Person,
  connectDatabase,
  disconnectDatabase,
} = require('./models/person')

const getUri = password => {
  const template = process.env.MONGODB_URI_TEMPLATE

  if (template) {
    if (!template.includes('<password>')) {
      throw new Error('MongoDB URI template must contain <password>')
    }

    return template.replace(
      '<password>',
      encodeURIComponent(password)
    )
  }

  const uri = process.env.MONGODB_URI

  if (uri && /^mongodb:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\//.test(uri)) {
    return uri
  }

  throw new Error(
    'Configure MONGODB_URI_TEMPLATE for Atlas or MONGODB_URI for local development'
  )
}

const main = async () => {
  const args = process.argv.slice(2)

  if (args.length !== 1 && args.length !== 3) {
    console.error('Usage: node mongo.js password [name number]')
    process.exitCode = 1
    return
  }

  const [password, name, number] = args

  try {
    await connectDatabase(getUri(password))

    if (args.length === 1) {
      const persons = await Person.find({})

      console.log('phonebook:')

      for (const person of persons) {
        console.log(`${person.name} ${person.number}`)
      }

      return
    }

    const person = await new Person({
      name,
      number,
    }).save()

    console.log(
      `added ${person.name} number ${person.number} to phonebook`
    )
  } catch (error) {
    console.error(
      error.name === 'ValidationError'
        ? error.message
        : `Database operation failed: ${error.name}`
    )

    process.exitCode = 1
  } finally {
    await disconnectDatabase()
  }
}

main()
