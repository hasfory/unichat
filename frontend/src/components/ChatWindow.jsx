import { useState, useEffect, useRef } from 'react'
import api from '../api'

const COLORS = ['#6C5CE7','#C97B4B','#4F86C6','#6B9E78','#9B6B9E','#E17055','#00B894']
function initials(name = '') {
  const p = name.trim().split(' ')
  return p.length >= 2 ? (p[0][0] + p[1][0]).toUpperCase() : name.slice(0, 2).toUpperCase()
}
function colorFor(id) { return COLORS[id % COLORS.length] }

const css = `
  .chat-wrap { flex: 1; display: flex; flex-direction: column; min-height: 0; }
  
  /* Хедер чату зроблено клікабельним */
  .chat-head { padding: 14px 22px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 12px; background: var(--s1); cursor: pointer; transition: background .15s; }
  .chat-head:hover { background: var(--s2); }
  .ch-name { font-size: 15px; font-weight: 600; }
  .ch-sub { font-size: 12px; color: var(--muted2); margin-top: 1px; }
  
  .info-btn { margin-left: auto; background: var(--s3); border: 1px solid var(--border); color: var(--text); padding: 7px 14px; border-radius: 9px; cursor: pointer; font-size: 12px; font-weight: 600; font-family: var(--font); transition: all .15s; pointer-events: none; }
  .chat-head:hover .info-btn { background: var(--border2); }

  /* CSS для модального вікна профілю */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 100; }
  .modal { background: var(--s1); border: 1px solid var(--border2); border-radius: 20px; padding: 32px; width: 360px; display: flex; flex-direction: column; position: relative; }
  .close-btn { position: absolute; top: 16px; right: 20px; background: none; border: none; color: var(--muted); cursor: pointer; font-size: 26px; line-height: 1; transition: color .15s; }
  .close-btn:hover { color: var(--text); }
  
  .profile-avatar { width: 84px; height: 84px; border-radius: 22px; font-size: 28px; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 700; margin: 0 auto 16px; }
  .profile-name { font-size: 20px; font-weight: 700; text-align: center; margin-bottom: 4px; }
  .profile-role { font-size: 12px; color: var(--accent2); text-align: center; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 24px; }
  
  .profile-info-row { display: flex; flex-direction: column; gap: 4px; padding: 12px 16px; background: var(--s3); border-radius: 12px; margin-bottom: 8px; }
  .profile-label { font-size: 11px; color: var(--muted2); text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px; }
  .profile-value { font-size: 14px; color: var(--text); font-weight: 500; }

  /* Чат повідомлення */
  .msgs { flex: 1; overflow-y: auto; padding: 18px 22px; display: flex; flex-direction: column; gap: 3px; }
  .msgs::-webkit-scrollbar { width: 4px; }
  .msgs::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }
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
`

export default function ChatWindow({ me, selectedUser }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [showProfile, setShowProfile] = useState(false) // Стан для модалки профілю
  const endRef = useRef(null)
  const inputRef = useRef(null)

  const loadMessages = () => {
    api.get(`/api/chat/${selectedUser.id}/`)
      .then(r => setMessages(r.data))
  }

  useEffect(() => {
    loadMessages()
  }, [selectedUser.id])

  useEffect(() => {
    const interval = setInterval(loadMessages, 3000)
    return () => clearInterval(interval)
  }, [selectedUser.id])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    if (!input.trim()) return
    const text = input.trim()
    setInput('')
    await api.post(`/api/chat/${selectedUser.id}/`, { text })
    loadMessages()
    inputRef.current?.focus()
  }

  return (
    <>
      <style>{css}</style>
      <div className="chat-wrap">
        
        {/* Клікабельний хедер */}
        <div className="chat-head" onClick={() => setShowProfile(true)}>
          <div className="mav" style={{ background: colorFor(selectedUser.id), width: 40, height: 40, fontSize: 13 }}>
            {initials(selectedUser.full_name)}
          </div>
          <div>
            <div className="ch-name">{selectedUser.full_name}</div>
            <div className="ch-sub">
              {selectedUser.role === 'student' ? 'Студент' : 'Викладач'}
            </div>
          </div>
          <button className="info-btn">Профіль</button>
        </div>

        <div className="msgs">
          {messages.map(msg => {
            const isOwn = msg.sender.id === me.id
            return (
              <div key={msg.id} className={`mw ${isOwn ? 'own' : 'other'}`}>
                <div className="mrow">
                  {!isOwn && (
                    <div className="mav" style={{ background: colorFor(msg.sender.id) }}>
                      {initials(msg.sender.full_name)}
                    </div>
                  )}
                  <div className={`bubble ${isOwn ? 'own' : 'other'}`}>{msg.text}</div>
                </div>
                <div className="mtime">
                  {new Date(msg.created_at).toLocaleTimeString('uk-UA', {
                    hour: '2-digit', minute: '2-digit'
                  })}
                </div>
              </div>
            )
          })}
          <div ref={endRef} />
        </div>

        <div className="inp-wrap">
          <textarea
            ref={inputRef}
            className="msg-inp"
            placeholder={`Написати ${selectedUser.full_name.split(' ')[0]}...`}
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

      {/* Модальне вікно профілю користувача */}
      {showProfile && (
        <div className="modal-overlay" onClick={() => setShowProfile(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setShowProfile(false)}>×</button>
            
            <div className="profile-avatar" style={{ background: colorFor(selectedUser.id) }}>
              {initials(selectedUser.full_name)}
            </div>
            
            <div className="profile-name">{selectedUser.full_name}</div>
            <div className="profile-role">
              {selectedUser.role === 'student' ? 'Студент' : 'Викладач'}
            </div>

            <div className="profile-info-row">
              <span className="profile-label">Електронна пошта</span>
              <span className="profile-value">{selectedUser.email}</span>
            </div>

            {(selectedUser.group || selectedUser.subject) && (
              <div className="profile-info-row">
                <span className="profile-label">
                  {selectedUser.role === 'student' ? 'Навчальна група' : 'Кафедра / Предмет'}
                </span>
                <span className="profile-value">
                  {selectedUser.group || selectedUser.subject}
                </span>
              </div>
            )}
            
          </div>
        </div>
      )}
    </>
  )
}