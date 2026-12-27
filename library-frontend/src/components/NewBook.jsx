import { useMutation } from '@apollo/client/react';
import { useState } from 'react'
import { ALL_AUTHORS, ALL_BOOKS, CREATE_BOOK } from '../queries';

const NewBook = (props) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [published, setPublished] = useState('')
  const [genre, setGenre] = useState('')
  const [genres, setGenres] = useState([])
  const [mutationError, setMutationError] = useState('')

  const [ createBook ] = useMutation(CREATE_BOOK, {
    refetchQueries: [{query: ALL_BOOKS}, {query: ALL_AUTHORS}]
  })

  if (!props.show) {
    return null
  }

  const submit = async (event) => {
    event.preventDefault()

    try {
      await createBook({variables: {title,published: Number(published),author,genres}})
      setMutationError('')
      setTitle('')
      setPublished('')
      setAuthor('')
      setGenres([])
      setGenre('')
    } catch (error) {
      setMutationError(error.message)
    }
  }

  const addGenre = () => {
    setGenres(genres.concat(genre))
    setGenre('')
  }

  return (
    <div>
      <form onSubmit={submit}>
        <div>
          <label>title
            <input
            value={title}
            onChange={({ target }) => setTitle(target.value)}
          />
          </label>
          
        </div>
        <div>
          <label>
            author
          <input
            value={author}
            onChange={({ target }) => setAuthor(target.value)}
          />
          </label>
        </div>
        <div>
          <label>
            published
            <input
            type="number"
            value={published}
            onChange={({ target }) => setPublished(target.value)}
          />
          </label>
                    
        </div>
        <div>
          <label htmlFor="genre">genre</label>
            <input
            id="genre"
            value={genre}
            onChange={({ target }) => setGenre(target.value)}
          />
          <button onClick={addGenre} type="button">
            add genre
          </button>
        </div>
        <div>genres: {genres.join(' ')}</div>
        <button type="submit">create book</button>
        {mutationError && <div role="alert">{mutationError}</div>}
      </form>
    </div>
  )
}

export default NewBook
