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
  .chat-head { padding: 14px 22px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 12px; background: var(--s1); }
  .ch-name { font-size: 15px; font-weight: 600; }
  .ch-sub { font-size: 12px; color: var(--muted2); margin-top: 1px; }
  
  .info-btn { margin-left: auto; background: var(--s3); border: 1px solid var(--border); color: var(--text); padding: 7px 14px; border-radius: 9px; cursor: pointer; font-size: 12px; font-weight: 600; font-family: var(--font); transition: all .15s; }
  .info-btn:hover { background: var(--s2); border-color: var(--border2); }

  /* Info Modal CSS */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 100; }
  .modal { background: var(--s1); border: 1px solid var(--border2); border-radius: 18px; padding: 28px; width: 380px; max-height: 80vh; display: flex; flex-direction: column; gap: 16px; }
  .modal-header { display: flex; justify-content: space-between; align-items: center; }
  .modal-title { font-size: 17px; font-weight: 700; }
  .close-btn { background: none; border: none; color: var(--muted); cursor: pointer; font-size: 24px; line-height: 1; transition: color .15s; }
  .close-btn:hover { color: var(--text); }
  
  .members-list { overflow-y: auto; max-height: 300px; display: flex; flex-direction: column; gap: 6px; margin: 10px 0; }
  .member-item { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 12px; background: var(--s3); }
  .creator-badge { margin-left: auto; font-size: 10px; background: rgba(108,92,231,0.15); color: var(--accent2); padding: 3px 6px; border-radius: 6px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
  
  .danger-btn { padding: 12px; border: none; border-radius: 11px; font-family: var(--font); font-size: 14px; font-weight: 600; cursor: pointer; background: rgba(225,112,85,0.1); color: #E17055; transition: all .15s; width: 100%; margin-top: auto; }
  .danger-btn:hover { background: #E17055; color: #fff; }

  /* Confirm Modal CSS */
  .confirm-modal { width: 340px; text-align: center; z-index: 110; }
  .confirm-text { font-size: 15px; color: var(--text); margin: 8px 0 20px; line-height: 1.4; }
  .confirm-btns { display: flex; gap: 10px; justify-content: center; }
  .modal-btn { flex: 1; padding: 11px; border: none; border-radius: 11px; font-family: var(--font); font-size: 14px; font-weight: 600; cursor: pointer; transition: all .15s; }
  .modal-btn.secondary { background: var(--s3); color: var(--text); }
  .modal-btn.secondary:hover { background: var(--border2); }
  .modal-btn.danger { background: #E17055; color: #fff; }
  .modal-btn.danger:hover { background: #d65c40; }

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
  .sender-name { font-size: 11px; color: var(--muted2); margin-bottom: 3px; padding: 0 3px; }
  .mtime { font-size: 10px; color: var(--muted); padding: 2px 3px; }
  .mav { width: 26px; height: 26px; border-radius: 7px; display: flex; align-items: center; justify-content: center; font-size: 9px; font-weight: 700; color: #fff; flex-shrink: 0; }
  .inp-wrap { padding: 14px 22px; border-top: 1px solid var(--border); background: var(--s1); display: flex; align-items: flex-end; gap: 10px; }
  .msg-inp { flex: 1; background: var(--s3); border: 1px solid var(--border); border-radius: 13px; padding: 10px 15px; color: var(--text); font-family: var(--font); font-size: 14px; outline: none; resize: none; min-height: 42px; max-height: 110px; line-height: 1.5; transition: border-color .15s; }
  .msg-inp::placeholder { color: var(--muted); }
  .msg-inp:focus { border-color: var(--accent); }
  .send-btn { width: 42px; height: 42px; border-radius: 12px; background: var(--accent); border: none; color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 17px; transition: all .15s; flex-shrink: 0; }
  .send-btn:hover { background: var(--accent2); transform: scale(1.05); }
`

export default function GroupChatWindow({ me, group }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [showInfo, setShowInfo] = useState(false)

  const [showConfirm, setShowConfirm] = useState(false) 
  
  const endRef = useRef(null)
  const inputRef = useRef(null)

  const isCreator = me.id === group.created_by

  const loadMessages = () => {
    api.get(`/api/groups/${group.id}/`)
      .then(r => setMessages(r.data))
  }

  useEffect(() => {
    loadMessages()
  }, [group.id])

  useEffect(() => {
    const interval = setInterval(loadMessages, 3000)
    return () => clearInterval(interval)
  }, [group.id])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    if (!input.trim()) return
    const text = input.trim()
    setInput('')
    await api.post(`/api/groups/${group.id}/`, { text })
    loadMessages()
    inputRef.current?.focus()
  }

  const confirmAction = async () => {
    try {
      await api.delete(`/api/groups/${group.id}/`)
      window.location.reload()
    } catch (error) {
      console.error(error)
      alert("Сталася помилка!")
    }
  }

  return (
    <>
      <style>{css}</style>
      <div className="chat-wrap">
        <div className="chat-head">
          <div style={{ fontSize: 24 }}>👥</div>
          <div>
            <div className="ch-name">{group.name}</div>
            <div className="ch-sub">{group.members.length} учасників</div>
          </div>
          
          <button className="info-btn" onClick={() => setShowInfo(true)}>
            Інформація
          </button>
        </div>

        <div className="msgs">
          {messages.map(msg => {
            const isOwn = msg.sender.id === me.id
            return (
              <div key={msg.id} className={`mw ${isOwn ? 'own' : 'other'}`}>
                {!isOwn && (
                  <div className="sender-name">{msg.sender.full_name?.split(' ').slice(0, 2).join(' ')}</div>
                )}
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
            placeholder={`Написати у ${group.name}...`}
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

      {showInfo && (
        <div className="modal-overlay" onClick={() => setShowInfo(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{group.name}</div>
              <button className="close-btn" onClick={() => setShowInfo(false)}>×</button>
            </div>
            
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: '-8px' }}>
              {group.members.length} учасників
            </div>

            <div className="members-list">
              {group.members.map(m => (
                <div key={m.id} className="member-item">
                  <div className="mav" style={{ background: colorFor(m.id), width: 32, height: 32, fontSize: 10 }}>
                    {initials(m.full_name)}
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>
                    {m.full_name}
                  </div>
                  {m.id === group.created_by && (
                    <div className="creator-badge">Творець</div>
                  )}
                </div>
              ))}
            </div>

            <button className="danger-btn" onClick={() => setShowConfirm(true)}>
              {isCreator ? '🗑 Видалити чат' : '🚪 Вийти з чату'}
            </button>
          </div>
        </div>
      )}

      {showConfirm && (
        <div className="modal-overlay" style={{ zIndex: 110 }} onClick={() => setShowConfirm(false)}>
          <div className="modal confirm-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Підтвердження</div>
            <div className="confirm-text">
              Ви дійсно хочете {isCreator ? 'видалити цей чат для всіх' : 'вийти з цього чату'}?
            </div>
            <div className="confirm-btns">
              <button className="modal-btn secondary" onClick={() => setShowConfirm(false)}>
                Скасувати
              </button>
              <button className="modal-btn danger" onClick={confirmAction}>
                {isCreator ? 'Видалити' : 'Вийти'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}