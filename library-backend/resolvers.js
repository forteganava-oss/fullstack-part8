const Book = require('./models/book')
const Author = require('./models/author');
const { GraphQLError, subscribe } = require("graphql");
const User = require('./models/user')
const jwt = require('jsonwebtoken')
const { PubSub } = require('graphql-subscriptions')
const pubsub = new PubSub()

    
const resolvers = {
  Query: {
    bookCount: async () => Book.collection.countDocuments(),
    authorCount: async () => Author.collection.countDocuments(),
    allBooks: async (root, args) => {
      const filter = {}
      if (args.title) {
        filter.title = args.title
      }
      if (args.published) {
        filter.published = args.published
      }
      if (args.genre) {
        filter.genres = args.genre
      }
      if (args.author) {
        const author = await Author.findOne({name: args.author})
        if (!author) {return []}
        filter.author = author._id
      }
      if (args.bookCount) {

      }
      return Book.find(filter).populate('author')
    },
    allAuthors: async () => {
      return Author.find({})
    },
    me: (root,args,context) => {
      return context.currentUser
    }
  },
  Author: {
    bookCount: (root,args,context) =>
       context.bookCountLoader.load(root._id)
  },
  Mutation: {
    addBook: async (root, args,context) => {
      const currentUser = context.currentUser
      if (!currentUser) {
        throw new GraphQLError('Not authenticated',{
         extensions: {
          code: 'UNAUTHENTICATED',

         }
        })
      }
      if (args.author.length < 5 || args.title.length < 5) {
        throw new GraphQLError('Author or Title name must be at least 5 characters long', {
          extensions: {
            code: 'BAD_BOOK_INPUT',
            invalidArgs: args.author,
          }
        })
      } 
      let author = await Author.findOne({ name: args.author})

      if (!author) {
        author = new Author({name: args.author})
        await author.save()
      
      }
      const book = new Book({...args, author: author._id})
      await book.save()
      const populatedBook = await book.populate('author')
      pubsub.publish('BOOK_ADDED', {bookAdded: populatedBook} )
      return populatedBook

     
    },
    editAuthor: async (root, args, context) => {
      const currentUser = context.currentUser
      if (!currentUser) {
        throw new GraphQLError('not authenticated',{
          extensions: {
            code: 'UNAUTHENTICATED',
          }
        })
      }
      const author = await Author.findOne({name: args.name})
      if (!author) return null
      author.born = args.setBornTo
      return author.save()
    },
    createUser: async (root,args) => {
      const user = new User({
        username: args.username,
        favoriteGenre: args.favoriteGenre,
      })
      return user.save()
      .catch(error => {
        throw new GraphQLError(`Creating the user failed: ${error.message}`, {
          extensions: {
            code: 'BAD_USER_INPUT',
            invalidArgs: args.username,
            error
          }
        })
      })
    },
    login: async (root,args) => {
      const user = await User.findOne({username: args.username})
      if (!user || args.password !== 'secret') {
        throw new GraphQLError('wrong credentials', {
          extensions: {
            code: 'BAD_USER_INPUT'
          }
        })
      }
      const userForToken = {
        username: user.username,
        id: user._id,
      }
      
      return {value: jwt.sign(userForToken, process.env.JWT_SECRET)}
    },
    _resetDatabase: async () => {
      if (process.env.NODE_ENV !== 'test') {
        throw new GraphQLError('_resetDatabase is only available in test mode')
      }
      await Author.deleteMany({})
      await Book.deleteMany({})
      await User.deleteMany({})
      return true
    },
    },
  Subscription:{
    bookAdded: {
      subscribe: () => pubsub.asyncIterableIterator('BOOK_ADDED')
    },
  },
};

module.exports = resolvers;
