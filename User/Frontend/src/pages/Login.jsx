import React, { useContext, useState } from 'react'
import { AppContext } from '../context/Context'
import { useNavigate } from 'react-router-dom'

const Login = () => {
  const [state, setState] = useState('Sign Up')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  
  const { loginUser, registerUser } = useContext(AppContext)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      let result
      if (state === 'Sign Up') {
        if (!username || !email) {
          setMessage('Please fill all fields')
          setLoading(false)
          return
        }
        result = await registerUser(username, email, otp)
      } else {
        if (!email) {
          setMessage('Please fill all fields')
          setLoading(false)
          return
        }
        result = await loginUser(email, otp)
      }

      if (result.success) {
        setMessage(result.message)
        setTimeout(() => {
          navigate('/')
        }, 1000)
      } else {
        setMessage(result.message)
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='flex items-center justify-center min-h-screen bg-gray-100'>
      <div className='bg-white p-8 rounded-lg shadow-lg w-full max-w-md'>
        <div className='text-2xl font-bold text-center mb-6'>
          {state === 'Sign Up' ? 'Create Account' : 'Login'}
        </div>

        {message && (
          <div className={`mb-4 p-3 rounded ${message.includes('successful') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {state === 'Sign Up' && (
            <div className='mb-4'>
              <label className='block text-gray-700 mb-2'>Username</label>
              <input
                type='text'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className='w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500'
                placeholder='Enter username'
              />
            </div>
          )}

          <div className='mb-4'>
            <label className='block text-gray-700 mb-2'>Email</label>
            <input
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className='w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500'
              placeholder='Enter email'
            />
          </div>

          <div className='mb-6'>
            <label className='block text-gray-700 mb-2'>OTP (6 digits)</label>
            <input
              type='text'
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className='w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500'
              placeholder='Enter OTP (first submit sends OTP)'
            />
          </div>

          <button
            type='submit'
            disabled={loading}
            className='w-full bg-blue-500 text-white py-2 rounded font-semibold hover:bg-blue-600 disabled:bg-gray-400'
          >
            {loading ? 'Loading...' : (state === 'Sign Up' ? 'Create Account' : 'Login')}
          </button>
        </form>

        <div className='mt-6 text-center'>
          {state === 'Sign Up' ? (
            <p>
              Already have an account?{' '}
              <button
                onClick={() => {
                  setState('Login')
                  setUsername('')
                  setEmail('')
                  setOtp('')
                  setMessage('')
                }}
                className='text-blue-500 font-semibold hover:underline'
              >
                Login here
              </button>
            </p>
          ) : (
            <p>
              Don't have an account?{' '}
              <button
                onClick={() => {
                  setState('Sign Up')
                  setUsername('')
                  setEmail('')
                  setOtp('')
                  setMessage('')
                }}
                className='text-blue-500 font-semibold hover:underline'
              >
                Sign up here
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Login
