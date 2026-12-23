require('dotenv').config()
const startServer = require('./server')
const connectToDatabase = require('./db')
const PORT = process.env.PORT || 4000
const MONGO_URI = process.env.MONGODB_URI

const main = async () => {
    await connectToDatabase(MONGO_URI)
    startServer(PORT)
}

main()


