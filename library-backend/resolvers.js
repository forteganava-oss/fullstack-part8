const { v1: uuid } = require("uuid");
const Book = require('./models/book')
const Author = require('./models/author');
const { UniqueArgumentDefinitionNamesRule, GraphQLError } = require("graphql");

    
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
        filter.genre = args.genre
      }
      if (args.author) {
        const author = Author.findOne({name: args.author})
        if (!author) {return []}
        filter.author = author._id
      }
      if (args.bookCount) {

      }
      return Book.find(filter).populate('author')
    },
    allAuthors: async () => {
      return Author.find({})
    }
  },
  Author: {
    bookCount: (root) =>
      Book.countDocuments({author: root._id})
  },
  Mutation: {
    addBook: async (root, args) => {
      if (args.author.length < 5 || args.book.title.length < 5) {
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
      return book.populate('author')
    },
    editAuthor: async (root, args) => {
      const author = await Author.findOne({name: args.name})
      if (!author) {
        throw new GraphQLError('Author not found', {
          extensions: {
            code: BAD_AUTHOR_INPUT,
            invalidArgs: args.name,
          }
        })
      }
      author.born = args.born
      return author.save()
    },
  },
};

module.exports = resolvers;
