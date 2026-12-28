import { useState } from 'react';
import { ALL_BOOKS,BOOK_ADDED } from '../queries'
import { useQuery,useSubscription } from "@apollo/client/react";


const Books = (props) => {
  const [genre,setGenre] = useState(null)
  const result = useQuery(ALL_BOOKS)
  useSubscription(BOOK_ADDED, {
    onData: ({data}) => {
      
      const addedBook = data.data.bookAdded
      window.alert(`${addedBook.title} added`)
    }
  })
  if (!props.show) {
    return null
  }
  
  if (result.loading) {return <div>loading...</div>}
  if (result.error) {
    return <div role="alert">Could not load books: {result.error.message}</div>
  }
  if (!result.data) {
    return <div>Books query returned no data.</div>
  }
  
  const allBooks = result.data.allBooks
  const books = genre
    ? allBooks.filter((book) => book.genres.includes(genre))
    : allBooks
  const allGenres = [...new Set(allBooks.flatMap((book) => book.genres))]
  
  return (
    <div>
      <h2>books</h2>
      {genre && <div><span>in genre</span> {genre}</div>}

      <table>
        <tbody>
          <tr>
            <th></th>
            <th>author</th>
            <th>published</th>
          </tr>
          {books.map((a) => (
            <tr key={a.id}>
              <td>{a.title}</td>
              <td>{a.author.name}</td>
              <td>{a.published}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        {allGenres.map((genre) => (
          <button key={genre} style={{ margin: 2, borderRadius: 3 }} onClick={() => setGenre(genre)}>{genre}</button>
        ))}
        <button onClick={() => setGenre(null)}>all genres</button>
      </div>
    </div>
  )
}

export default Books
