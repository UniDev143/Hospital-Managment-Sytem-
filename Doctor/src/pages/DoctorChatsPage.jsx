import React, { useEffect, useState } from 'react'
import AppShell from '../components/layout/AppShell'
import DoctorTopbar from '../components/dashboard/DoctorTopbar'
import DoctorSidebar from '../components/dashboard/DoctorSidebar.jsx'
import { useDoctorApp } from '../context/DoctorAppContext.jsx'
import { useChatApi } from '../lib/useChat'
import apiClient from '../lib/apiClient'

export default function DoctorChatsPage() {
  const { doctor, logout, sidebarItems } = useDoctorApp()
  const [chats, setChats] = useState([])
  const [activeChat, setActiveChat] = useState(null)
  const [messages, setMessages] = useState([])
  const [allMessages, setAllMessages] = useState([])
  const [startIndex, setStartIndex] = useState(0)
  const containerRef = React.useRef(null)
  const [text, setText] = useState('')
  const chatApi = useChatApi()

  const loadChats = async () => {
    const res = await apiClient.get('/api/chats/mine')
    setChats(res.data.chats || [])
  }

  useEffect(() => {
    loadChats()
  }, [])

  useEffect(() => {
    if (!activeChat) return
    const msgs = activeChat.messages || []
    setAllMessages(msgs)
    const total = msgs.length
    const start = Math.max(0, total - 10)
    setStartIndex(start)
    setMessages(msgs.slice(start))
    chatApi.joinChat(activeChat._id)
    const handle = (payload) => {
      if (payload.chatId === activeChat._id) {
        setMessages((m) => [...m, payload.message])
      }
    }
    const handleTyping = ({ chatId, userId, isTyping }) => {
      if (chatId === activeChat._id) {
        setTyping(isTyping)
      }
    }
    const handleMessagesRead = ({ chatId, messageIds }) => {
      if (chatId === activeChat._id) {
        setMessages((cur) => cur.map(msg => messageIds.includes(String(msg._id)) ? { ...msg, read: true } : msg))
      }
    }
    chatApi.onMessage(handle)
    chatApi.onTyping(handleTyping)
    chatApi.onMessagesRead(handleMessagesRead)
    // Mark all messages read for this chat
    chatApi.markRead(activeChat._id, [])
    return () => {
      chatApi.offMessage(handle)
      chatApi.offTyping(handleTyping)
      chatApi.offMessagesRead(handleMessagesRead)
    }
  }, [activeChat])

  const [typing, setTyping] = useState(false)

  const handleSend = async () => {
    if (!activeChat || !text.trim()) return
    chatApi.sendMessage({ chatId: activeChat._id, text })
    setText('')
  }

  const handleFile = async (file) => {
    if (!activeChat || !file) return
    const fd = new FormData()
    fd.append('file', file)
    const res = await apiClient.post(`/api/chats/${activeChat._id}/attachments`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
    const url = res.data.url
    // send a message with attachment URL
    chatApi.sendMessage({ chatId: activeChat._id, text: '', attachments: [url] })
  }

  const handleScroll = (e) => {
    const el = containerRef.current
    if (!el) return
    if (el.scrollTop <= 10 && startIndex > 0) {
      const prevScrollHeight = el.scrollHeight
      const prevScrollTop = el.scrollTop
      const chunk = 10
      const newStart = Math.max(0, startIndex - chunk)
      setStartIndex(newStart)
      setMessages(allMessages.slice(newStart))
      requestAnimationFrame(() => {
        el.scrollTop = el.scrollHeight - prevScrollHeight + prevScrollTop
      })
    }
  }

  return (
    <AppShell header={<DoctorTopbar doctor={doctor} onLogout={logout} />} sidebar={<DoctorSidebar items={sidebarItems} onLogout={logout} />}>
      <div className='max-w-6xl mx-auto grid grid-cols-4 gap-4'>
        <div className='col-span-1 bg-white rounded shadow p-4'>
          <h3 className='font-semibold mb-3'>Chats</h3>
          <div className='space-y-2'>
            {chats.map(c => (
              <div key={c._id} className='p-2 border rounded cursor-pointer' onClick={() => setActiveChat(c)}>
                <div className='font-medium'>{c.patientId?.name || 'Patient'}</div>
                <div className='text-sm text-gray-500'>{c.lastMessageAt ? new Date(c.lastMessageAt).toLocaleString() : ''}</div>
              </div>
            ))}
          </div>
        </div>

        <div className='col-span-3 bg-white rounded shadow p-4 flex flex-col'>
          {!activeChat ? <div className='text-gray-500'>Select a chat</div> : (
            <>
              <div ref={containerRef} onScroll={handleScroll} className='flex-1 overflow-y-auto space-y-2 mb-4'>
                {messages.map((m, i) => (
                  <div key={i} className={`p-2 rounded ${m.senderKind === 'doctor' ? 'bg-sky-100 self-end' : 'bg-gray-100 self-start'}`}>
                    {m.text}
                  </div>
                ))}
              </div>
              <div className='flex gap-2'>
                <input value={text} onChange={(e) => setText(e.target.value)} className='flex-1 p-2 border rounded' />
                <button onClick={handleSend} className='px-4 py-2 bg-sky-600 text-white rounded'>Send</button>
              </div>
            </>
          )}
        </div>
      </div>
    </AppShell>
  )
}
