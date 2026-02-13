import { useState } from 'react'
import LoginPage from './components/LoginPage'
import ChatRoom from './components/ChatRoom'

function App() {
  const [userName, setUserName] = useState(localStorage.getItem('chatUserName') || '')

  const handleLogin = (name) => {
    localStorage.setItem('chatUserName', name)
    setUserName(name)
  }

  const handleLogout = () => {
    localStorage.removeItem('chatUserName')
    setUserName('')
  }

  if (!userName) {
    return <LoginPage onLogin={handleLogin} />
  }

  return <ChatRoom userName={userName} onLogout={handleLogout} />
}

export default App
