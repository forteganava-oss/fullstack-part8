
import { useQuery } from '@apollo/client/react'
import { ALL_AUTHORS, UPDATE_AUTHOR } from '../queries'
import { useMutation } from '@apollo/client/react'
import { useState } from 'react';

const Authors = (props) => {
  const result = useQuery(ALL_AUTHORS)
  const [name, setName ] = useState('')
  const [year, setYear] = useState(1900)
  const token = localStorage.getItem('books-user-token')
  const [ editAuthor ] = useMutation(UPDATE_AUTHOR, {
    refetchQueries: [{query: ALL_AUTHORS}]
  })
  
  if (!props.show) {
    return null
  }
  if (result.loading) { return <div>loading data...</div>}
  if (result.error) {
    return <div>Error en ALL_AUTHORS: {result.error.message}</div>
  }
  const authors = result.data.allAuthors
  const changeBirthYear = async (event) => {
    event.preventDefault()
    if (!name) return
    const authorExist = authors.some(a => a.name === name)
    if (!authorExist) {
      setName('Not existing author')
      return 
    }
    await editAuthor({variables: {name, setBornTo: Number(year)}})
    setName('')
    setYear(1900)

  }
  
  return (
    <div>
      <h2>authors</h2>
      <table>
        <tbody>
          <tr>
            <th></th>
            <th>born</th>
            <th>books</th>
          </tr>
          {authors.map((a) => (
            <tr key={a.id}>
              <td>{a.name}</td>
              <td>{a.born}</td>
              <td>{a.bookCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {token && (
      <div>
        <h2>Set birthyear</h2>
        <form onSubmit={changeBirthYear}>
          <div>
            <label htmlFor='names'>name</label>
           <select name='names' value={name} onChange={(e) => setName(e.target.value)}  >
            {authors.map((a) => (
              <option key={a.id} value={a.name}>{a.name}</option>
            ))}
           </select>
           </div>
         
         <div>
          <label>
          born <input type='number' value={year} onChange={(e) => setYear(e.target.value)}/>
         </label>
         </div>
         <button type='submit'>update author</button>
          </form>
        </div>)
       
       

      }
      
       </div>  
          
         
      
  )
}

export default Authors
