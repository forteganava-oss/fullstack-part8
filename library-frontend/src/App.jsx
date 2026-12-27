import { useState } from 'react'
import Authors from './components/Authors'
import Books from './components/Books'
import NewBook from './components/NewBook'
import LoginForm from './components/LoginForm'
import Recommended from './components/Recommended'
import { useApolloClient } from '@apollo/client/react';

const App = () => {
  const [page, setPage] = useState('authors')
  const [token, setToken] = useState(localStorage.getItem('books-user-token'))
  const client = useApolloClient()
  const onLogOut = () => {
    setToken(null)
    localStorage.clear()
    client.resetStore()
    
  }

  return (
    <div>
      <div>
        <button onClick={() => setPage('authors')}>authors</button>
        <button onClick={() => setPage('books')}>books</button>
        <button disabled={!token} onClick={() => setPage('add')}>add book</button>
        <button disabled={!token} onClick={ () => setPage('recommended')}>recommended</button> 
        { token ? <button onClick={onLogOut}>logout</button> : <button onClick={()=> setPage('login')}>login</button>}
      </div>

      <Authors show={page === 'authors'} />

      <Books show={page === 'books'} />

      <NewBook show={page === 'add'} />
      <Recommended show={page === 'recommended'} />
      <LoginForm show={page === 'login'} setToken={setToken} />
    </div>
  )
}

export default App
