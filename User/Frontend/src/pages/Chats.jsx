import React, { useEffect, useState } from 'react'
import apiClient from '../lib/apiClient.js'
import { useChatApi } from '../lib/useChat'

const Chats = () => {
  const [chats, setChats] = useState([])
  const [active, setActive] = useState(null)
  const [messages, setMessages] = useState([])
  const [allMessages, setAllMessages] = useState([])
  const [startIndex, setStartIndex] = useState(0)
  const containerRef = React.useRef(null)
  const [text, setText] = useState('')
  const chatApi = useChatApi()

  const load = async () => {
    const res = await apiClient.get('/api/chats/mine')
    setChats(res.data.chats || [])
  }

  useEffect(() => { load() }, [])

  useEffect(() => {
    if (!active) return
    const msgs = active.messages || []
    setAllMessages(msgs)
    const total = msgs.length
    const start = Math.max(0, total - 10)
    setStartIndex(start)
    setMessages(msgs.slice(start))
    // join socket room
    chatApi.joinChat(active._id)
    const handler = (payload) => {
      if (payload.chatId === active._id) setMessages((m) => [...m, payload.message])
    }
    const handleTyping = ({ chatId, userId, isTyping }) => {
      if (chatId === active._id) setTyping(isTyping)
    }
    const handleMessagesRead = ({ chatId, messageIds }) => {
      if (chatId === active._id) setMessages((cur) => cur.map(msg => messageIds.includes(String(msg._id)) ? { ...msg, read: true } : msg))
    }
    chatApi.onMessage(handler)
    chatApi.onTyping(handleTyping)
    chatApi.onMessagesRead(handleMessagesRead)
    // mark all as read when opening
    chatApi.markRead(active._id, [])
    return () => {
      chatApi.offMessage(handler)
      chatApi.offTyping(handleTyping)
      chatApi.offMessagesRead(handleMessagesRead)
    }
  }, [active])

  // handle scroll to top to load older messages
  const handleScroll = async (e) => {
    const el = containerRef.current
    if (!el) return
    if (el.scrollTop <= 10 && startIndex > 0) {
      const prevScrollHeight = el.scrollHeight
      const prevScrollTop = el.scrollTop
      const chunk = 10
      const newStart = Math.max(0, startIndex - chunk)
      setStartIndex(newStart)
      setMessages(allMessages.slice(newStart))
      // preserve scroll position after DOM updates
      requestAnimationFrame(() => {
        el.scrollTop = el.scrollHeight - prevScrollHeight + prevScrollTop
      })
    }
  }

  const [typing, setTyping] = useState(false)

  const send = () => {
    if (!active || !text.trim()) return
    chatApi.sendMessage({ chatId: active._id, text })
    setText('')
  }

  const handleFile = async (file) => {
    if (!active || !file) return
    const fd = new FormData()
    fd.append('file', file)
    const res = await apiClient.post(`/api/chats/${active._id}/attachments`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
    const url = res.data.url
    chatApi.sendMessage({ chatId: active._id, text: '', attachments: [url] })
  }

  return (
    <div className='py-8'>
      <h2 className='text-2xl font-semibold mb-4'>Chats</h2>
      <div className='grid md:grid-cols-4 gap-4'>
        <div className='md:col-span-1 bg-white p-4 rounded shadow'>
          <h3 className='mb-3 font-medium'>Doctors</h3>
          <div className='space-y-2'>
            {chats.map(c => (
              <div key={c._id} className='p-2 border rounded cursor-pointer' onClick={() => setActive(c)}>
                <div className='font-medium'>{c.doctorProfileId?.staffUserId?.name || c.doctorProfileId?.staffUserId?.email || 'Doctor'}</div>
                <div className='text-sm text-gray-500'>{c.lastMessageAt ? new Date(c.lastMessageAt).toLocaleString() : ''}</div>
              </div>
            ))}
          </div>
        </div>
        <div className='md:col-span-3 bg-white p-4 rounded shadow flex flex-col'>
          {!active ? <div className='text-gray-500'>Select a doctor to start chat</div> : (
            <>
              <div ref={containerRef} onScroll={handleScroll} className='flex-1 overflow-y-auto mb-4 space-y-2'>
                {messages.map((m, i) => (
                  <div key={i} className={`p-2 rounded ${m.senderKind === 'patient' ? 'bg-sky-100 self-end' : 'bg-gray-100 self-start'}`}>{m.text}</div>
                ))}
              </div>
              <div className='mb-2 text-sm text-gray-500'>{typing ? 'Typing...' : ''}</div>
              <div className='flex gap-2'>
                <input value={text} onChange={(e) => setText(e.target.value)} className='flex-1 p-2 border rounded' />
                <input type='file' onChange={(e) => handleFile(e.target.files?.[0])} />
                <button onClick={send} className='px-4 py-2 bg-blue-600 text-white rounded'>Send</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Chats
