import { io } from 'socket.io-client'
import { useEffect, useRef, useState } from 'react'

let socket = null
const ensureSocket = (backendUrl) => {
  if (socket) return socket
  socket = io(backendUrl || import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000', { withCredentials: true })
  return socket
}

export function useChatApi() {
  const [connected, setConnected] = useState(false)
  const socketRef = useRef(null)

  useEffect(() => {
    const s = ensureSocket()
    socketRef.current = s
    const onConnect = () => setConnected(true)
    const onDisconnect = () => setConnected(false)
    s.on('connect', onConnect)
    s.on('disconnect', onDisconnect)
    return () => {
      s.off('connect', onConnect)
      s.off('disconnect', onDisconnect)
    }
  }, [])

  const joinChat = (chatId) => socketRef.current?.emit('joinChat', { chatId })
  const sendMessage = (payload) => socketRef.current?.emit('sendMessage', payload)
  const onMessage = (cb) => socketRef.current?.on('message', cb)
  const offMessage = (cb) => socketRef.current?.off('message', cb)
  const sendTyping = (chatId, isTyping) => socketRef.current?.emit('typing', { chatId, isTyping })
  const onTyping = (cb) => socketRef.current?.on('typing', cb)
  const offTyping = (cb) => socketRef.current?.off('typing', cb)
  const markRead = (chatId, messageIds) => socketRef.current?.emit('markRead', { chatId, messageIds })

  const onMessagesRead = (cb) => socketRef.current?.on('messagesRead', cb)
  const offMessagesRead = (cb) => socketRef.current?.off('messagesRead', cb)

  // Attachment upload via REST will be used from pages directly using apiClient.

  return { connected, joinChat, sendMessage, onMessage, offMessage, sendTyping, onTyping, offTyping, markRead, onMessagesRead, offMessagesRead }
}
