const Book = require('./models/book');
const DataLoader = require('dataloader');

const batchBookCounts = async (authorsIds) => {
    const counts = await Book.aggregate([
        { $match: {author: { $in: authorsIds}}},
        { $group: {_id: '$author', count: {$sum: 1}}}     
    ])

    const countMap = {}
    counts.forEach((item) => {
        countMap[item._id.toString()] = item.count
    })
    return authorsIds.map(id => countMap[id.toString()] || 0) 
}

const createBookCountLoader = () => new DataLoader(batchBookCounts)
module.exports = createBookCountLoader