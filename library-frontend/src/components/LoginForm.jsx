import { useState } from 'react'
import { useMutation } from '@apollo/client/react'
import { LOGIN } from '../queries'

const LoginForm = (props) => {
    
    const [userName, setUserName] = useState('')
    const [password, setPassword] = useState('')
    const [loginError, setLoginError] = useState('')
    
    const [login, { loading }] = useMutation(LOGIN)

    if (!props.show) return null

    const submit = async (e) => {
        e.preventDefault()
        setLoginError('')
        try {
            const { data } = await login({variables: {username: userName, password}})
            const token = data.login.value
            props.setToken(token)
            localStorage.setItem('books-user-token', token)
            await props.onLogin()
        } catch (error) {
            setLoginError(error.message)
        }
    }

    return (
        <div>
            <form onSubmit={submit}>
                <div>
                    <label htmlFor="username">username</label>
                    <input id="username" value={userName} onChange={(e) => 
                        setUserName(e.target.value)
                    }/>
                </div>
                <div>
                    <label htmlFor="password">password</label>
                    <input id="password" type='password' value={password} onChange={(e) => setPassword(e.target.value)}/>
                </div>
                <button type='submit' disabled={loading}>login</button>
                {loginError && <div role="alert">login failed: {loginError}</div>}
            </form>
        </div>
    )
}

export default LoginForm