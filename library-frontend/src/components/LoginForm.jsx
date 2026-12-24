import { useState } from 'react'
import { useMutation } from '@apollo/client/react'
import { LOGIN } from '../queries'

const LoginForm = (props) => {
    
    const [userName, setUserName] = useState('')
    const [password, setPassword] = useState('')
    
    const [login] = useMutation(LOGIN, {
        onCompleted: (data) => { 
            const token = data.login.value
            props.setToken(token)
            localStorage.setItem('books-user-token', token)

        },
        onError: (error) => {
            console.log(error.message)
        }
    })
    if (!props.show) return null
    const submit = (e) => {
        e.preventDefault()
        login({variables: {userName, password}})
    }

    return (
        <div>
            <form onSubmit={submit}>
                <div>
                    username <input value={userName} onChange={(e) => 
                        setUserName(e.target.value)
                    }/>
                </div>
                <div>
                    password, <input type='password' value={password} onChange={(e) => setPassword(e.target.value)}/>
                </div>
                <button type='submit'>login</button>
            </form>
        </div>
    )
}

export default LoginForm