const mongoose = require('mongoose')

const personSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minLength: [3, 'Name must contain at least 3 characters'],
    unique: true,
  },
  number: {
    type: String,
    required: true,
    trim: true,
    minLength: [8, 'Phone number must contain at least 8 characters'],
    validate: {
      validator: value => /^\d{2,3}-\d+$/.test(value),
      message: 'Phone number must contain a two or three digit prefix followed by a hyphen and digits',
    },
  },
})

personSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString()
    delete returnedObject._id
    delete returnedObject.__v
  },
})

const Person = mongoose.model('Person', personSchema)

const connectDatabase = async uri => {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured')
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  })

  await Person.init()
}

const disconnectDatabase = () => mongoose.disconnect()

module.exports = {
  Person,
  connectDatabase,
  disconnectDatabase,
}
