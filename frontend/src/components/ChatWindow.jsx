import { useState, useEffect, useRef } from 'react'
import api from '../api'

const COLORS = ['#6C5CE7','#C97B4B','#4F86C6','#6B9E78','#9B6B9E','#E17055','#00B894']
function initials(name = '') {
  const p = name.trim().split(' ')
  return p.length >= 2 ? (p[0][0] + p[1][0]).toUpperCase() : name.slice(0, 2).toUpperCase()
}
function colorFor(id) { return COLORS[id % COLORS.length] }

function formatDate(dateStr) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' })
}

function groupByDate(messages) {
  return messages.reduce((acc, msg) => {
    const date = msg.created_at?.split('T')[0] || 'unknown'
    if (!acc[date]) acc[date] = []
    acc[date].push(msg)
    return acc
  }, {})
}

const css = `
  .chat-wrap { flex: 1; display: flex; flex-direction: column; min-height: 0; }
  .chat-head { padding: 14px 22px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 12px; background: var(--s1); }
  .ch-name { font-size: 15px; font-weight: 600; }
  .ch-sub { font-size: 12px; color: var(--muted2); margin-top: 1px; }
  .dot-on { width: 7px; height: 7px; background: var(--green); border-radius: 50%; }
  .online-txt { font-size: 11px; color: var(--green); margin-left: 4px; }
  .msgs { flex: 1; overflow-y: auto; padding: 18px 22px; display: flex; flex-direction: column; gap: 3px; }
  .msgs::-webkit-scrollbar { width: 4px; }
  .msgs::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }
  .date-sep { text-align: center; margin: 14px 0; font-size: 11px; color: var(--muted); display: flex; align-items: center; gap: 10px; }
  .date-sep::before, .date-sep::after { content: ''; flex: 1; height: 1px; background: var(--border); }
  .mw { display: flex; flex-direction: column; margin-bottom: 2px; }
  .mw.own { align-items: flex-end; }
  .mw.other { align-items: flex-start; }
  .mrow { display: flex; align-items: flex-end; gap: 7px; max-width: 70%; }
  .mw.own .mrow { flex-direction: row-reverse; }
  .bubble { padding: 9px 14px; border-radius: 16px; font-size: 14px; line-height: 1.55; word-break: break-word; }
  .bubble.own { background: var(--accent); color: #fff; border-bottom-right-radius: 4px; }
  .bubble.other { background: var(--s3); color: var(--text); border-bottom-left-radius: 4px; }
  .mtime { font-size: 10px; color: var(--muted); padding: 2px 3px; }
  .mav { width: 26px; height: 26px; border-radius: 7px; display: flex; align-items: center; justify-content: center; font-size: 9px; font-weight: 700; color: #fff; flex-shrink: 0; }
  .inp-wrap { padding: 14px 22px; border-top: 1px solid var(--border); background: var(--s1); display: flex; align-items: flex-end; gap: 10px; }
  .msg-inp { flex: 1; background: var(--s3); border: 1px solid var(--border); border-radius: 13px; padding: 10px 15px; color: var(--text); font-family: var(--font); font-size: 14px; outline: none; resize: none; min-height: 42px; max-height: 110px; line-height: 1.5; transition: border-color .15s; }
  .msg-inp::placeholder { color: var(--muted); }
  .msg-inp:focus { border-color: var(--accent); }
  .send-btn { width: 42px; height: 42px; border-radius: 12px; background: var(--accent); border: none; color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 17px; transition: all .15s; flex-shrink: 0; }
  .send-btn:hover { background: var(--accent2); transform: scale(1.05); }
  .no-chat { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; color: var(--muted); }
  .no-chat-icon { font-size: 38px; opacity: .25; }
  .av { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: #fff; flex-shrink: 0; }
`

export default function ChatWindow({ me, selectedUser }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const endRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (!selectedUser) return
    api.get(`/api/chat/${selectedUser.id}/`)
      .then(res => setMessages(res.data))
  }, [selectedUser])

  useEffect(() => {
    if (!selectedUser) return
    const interval = setInterval(() => {
      api.get(`/api/chat/${selectedUser.id}/`)
        .then(res => setMessages(res.data))
    }, 3000)
    return () => clearInterval(interval)
  }, [selectedUser])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    if (!input.trim() || !selectedUser) return
    const text = input.trim()
    setInput('')
    try {
      const res = await api.post(`/api/chat/${selectedUser.id}/`, { text })
      setMessages(prev => [...prev, res.data])
    } catch (e) {
      console.error(e)
    }
    inputRef.current?.focus()
  }

  if (!selectedUser) {
    return (
      <>
        <style>{css}</style>
        <div className="no-chat">
          <div className="no-chat-icon">💬</div>
          <div>Оберіть контакт зі списку</div>
        </div>
      </>
    )
  }

  const grouped = groupByDate(messages)

  return (
    <>
      <style>{css}</style>
      <div className="chat-wrap">
        <div className="chat-head">
          <div className="av" style={{ background: colorFor(selectedUser.id) }}>
            {initials(selectedUser.full_name)}
          </div>
          <div>
            <div className="ch-name">
              {selectedUser.full_name?.split(' ').slice(0, 2).join(' ')}
            </div>
            <div className="ch-sub">
              {selectedUser.subject || selectedUser.group}
            </div>
          </div>
          <div className="dot-on" />
          <span className="online-txt">онлайн</span>
        </div>

        <div className="msgs">
          {Object.entries(grouped).map(([date, msgs]) => (
            <div key={date}>
              <div className="date-sep">{formatDate(date)}</div>
              {msgs.map(msg => {
                const isOwn = msg.sender.id === me.id
                return (
                  <div key={msg.id} className={`mw ${isOwn ? 'own' : 'other'}`}>
                    <div className="mrow">
                      {!isOwn && (
                        <div className="mav"
                          style={{ background: colorFor(msg.sender.id) }}>
                          {initials(msg.sender.full_name)}
                        </div>
                      )}
                      <div className={`bubble ${isOwn ? 'own' : 'other'}`}>
                        {msg.text}
                      </div>
                    </div>
                    <div className="mtime">
                      {new Date(msg.created_at).toLocaleTimeString('uk-UA', {
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <div className="inp-wrap">
          <textarea
            ref={inputRef}
            className="msg-inp"
            placeholder={`Повідомлення`}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault(); send()
              }
            }}
            rows={1}
          />
          <button className="send-btn" onClick={send}>↑</button>
        </div>
      </div>
    </>
  )
}