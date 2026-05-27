import { useState, useEffect } from 'react'
import api from '../api'

const COLORS = ['#6C5CE7','#C97B4B','#4F86C6','#6B9E78','#9B6B9E','#E17055','#00B894']
function initials(name = '') {
  const p = name.trim().split(' ')
  return p.length >= 2 ? (p[0][0] + p[1][0]).toUpperCase() : name.slice(0, 2).toUpperCase()
}
function colorFor(id) { return COLORS[id % COLORS.length] }

const css = `
  .sidebar { width: 270px; flex-shrink: 0; background: var(--s1); border-right: 1px solid var(--border); display: flex; flex-direction: column; }
  .sb-head { padding: 18px 16px 14px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
  .brand { font-size: 17px; font-weight: 700; }
  .brand span { color: var(--accent2); }
  .me-card { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--border); background: var(--s2); }
  .av { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: #fff; flex-shrink: 0; }
  .me-name { font-size: 13px; font-weight: 600; }
  .me-role { font-size: 11px; color: var(--muted2); margin-top: 1px; }
  .out-btn { margin-left: auto; background: none; border: 1px solid var(--border); color: var(--muted2); font-size: 11px; padding: 4px 8px; border-radius: 7px; cursor: pointer; font-family: var(--font); transition: all .15s; }
  .out-btn:hover { color: var(--text); border-color: var(--border2); }
  .sb-sec { padding: 12px 16px 6px; font-size: 10px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: var(--muted); display: flex; align-items: center; justify-content: space-between; }
  .sb-sec-btn { background: none; border: none; color: var(--accent2); font-size: 18px; cursor: pointer; line-height: 1; padding: 0; transition: transform .15s; }
  .sb-sec-btn:hover { transform: scale(1.2); }
  .contacts { flex: 1; overflow-y: auto; padding-bottom: 12px; }
  .contacts::-webkit-scrollbar { width: 4px; }
  .contacts::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 2px; }
  .ci { display: flex; align-items: center; gap: 10px; padding: 9px 16px; cursor: pointer; transition: background .12s; position: relative; }
  .ci:hover { background: var(--s2); }
  .ci.active { background: rgba(108,92,231,0.08); }
  .ci.active::before { content: ''; position: absolute; left: 0; top: 50%; transform: translateY(-50%); width: 3px; height: 55%; background: var(--accent2); border-radius: 0 2px 2px 0; }
  .ci-name { font-size: 13px; font-weight: 600; }
  .ci-sub { font-size: 11px; color: var(--muted2); margin-top: 1px; }
  .dot { width: 7px; height: 7px; background: var(--green); border-radius: 50%; flex-shrink: 0; }
  .gav { width: 36px; height: 36px; border-radius: 10px; background: var(--s3); display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
  
  /* СТИЛЬ ДЛЯ БЕЙДЖА НЕПРОЧИТАНИХ ПОВІДОМЛЕНЬ */
  .unread-badge { background: #ff4757; color: #fff; font-size: 11px; font-weight: 700; padding: 2px 7px; border-radius: 10px; margin-left: auto; display: flex; align-items: center; justify-content: center; min-width: 18px; line-height: 1; }

  /* MODAL */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 100; }
  .modal { background: var(--s1); border: 1px solid var(--border2); border-radius: 18px; padding: 28px; width: 420px; max-height: 80vh; display: flex; flex-direction: column; gap: 16px; }
  .modal-title { font-size: 17px; font-weight: 700; }
  .modal-input { width: 100%; padding: 10px 14px; background: var(--s3); border: 1px solid var(--border); border-radius: 11px; color: var(--text); font-family: var(--font); font-size: 14px; outline: none; }
  .modal-input:focus { border-color: var(--accent); }
  .modal-label { font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: var(--muted2); margin-bottom: 8px; display: block; }
  .members-list { overflow-y: auto; max-height: 280px; display: flex; flex-direction: column; gap: 4px; }
  .member-item { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-radius: 10px; cursor: pointer; transition: background .12s; }
  .member-item:hover { background: var(--s3); }
  .member-item.selected { background: rgba(108,92,231,0.12); }
  .member-check { width: 18px; height: 18px; border-radius: 5px; border: 1px solid var(--border2); margin-left: auto; display: flex; align-items: center; justify-content: center; font-size: 11px; }
  .member-item.selected .member-check { background: var(--accent); border-color: var(--accent); }
  .modal-btns { display: flex; gap: 10px; }
  .modal-btn { flex: 1; padding: 11px; border: none; border-radius: 11px; font-family: var(--font); font-size: 14px; font-weight: 600; cursor: pointer; transition: all .15s; }
  .modal-btn.primary { background: var(--accent); color: #fff; }
  .modal-btn.primary:hover { background: var(--accent2); }
  .modal-btn.secondary { background: var(--s3); color: var(--muted2); }
  .modal-btn.secondary:hover { color: var(--text); }
`

function CreateGroupModal({ users, onClose, onCreate }) {
  const [name, setName] = useState('')
  const [selected, setSelected] = useState([])

  const toggle = (id) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  const handleModalCreate = () => {
    if (!name.trim() || selected.length === 0) return
    onCreate({ name: name.trim(), members: selected })
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">Новий груповий чат</div>

        <div>
          <span className="modal-label">Назва чату</span>
          <input
            className="modal-input"
            placeholder="Група ТК-31"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </div>

        <div>
          <span className="modal-label">Учасники ({selected.length} обрано)</span>
          <div className="members-list">
            {users.map(u => (
              <div
                key={u.id}
                className={`member-item ${selected.includes(u.id) ? 'selected' : ''}`}
                onClick={() => toggle(u.id)}
              >
                <div className="av" style={{ background: colorFor(u.id), width: 32, height: 32, fontSize: 10 }}>
                  {initials(u.full_name)}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    {u.full_name?.split(' ').slice(0, 2).join(' ')}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--muted2)' }}>
                    {u.role === 'student' ? 'Студент' : 'Викладач'} · {u.group}
                  </div>
                </div>
                <div className="member-check">
                  {selected.includes(u.id) && '✓'}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="modal-btns">
          <button className="modal-btn secondary" onClick={onClose}>Скасувати</button>
          <button
            className="modal-btn primary"
            onClick={handleModalCreate}
            disabled={!name.trim() || selected.length === 0}
          >
            Створити
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Sidebar({ me, users, selectedUser, selectedGroup, onSelect, onSelectGroup, onLogout }) {
  const [groups, setGroups] = useState([])
  const [showModal, setShowModal] = useState(false)

  const others = users.filter(u => u.role !== me.role)
  const classmates = users.filter(u => u.role === me.role && u.group === me.group)
  const otherStudents = users.filter(u => u.role === me.role && u.group !== me.group)

  const loadGroups = () => {
    api.get('/api/groups/').then(r => setGroups(r.data))
  }

  useEffect(() => { loadGroups() }, [])

  const handleServerCreate = async ({ name, members }) => {
    try {
      await api.post('/api/groups/', { name, members })
      setShowModal(false)
      loadGroups()
    } catch (error) {
      console.error("Деталі від сервера:", error.response?.data)
      alert("Сталася помилка при створенні чату.")
    }
  }

  const renderContact = (u) => (
    <div key={u.id}
      className={`ci ${selectedUser?.id === u.id ? 'active' : ''}`}
      onClick={() => onSelect(u)}>
      <div style={{ position: 'relative' }}>
        <div className="av" style={{ background: colorFor(u.id) }}>{initials(u.full_name)}</div>
        <div className="dot" style={{ position: 'absolute', bottom: -1, right: -1 }} />
      </div>
      <div>
        <div className="ci-name">{u.full_name?.split(' ').slice(0, 2).join(' ')}</div>
        <div className="ci-sub">{u.subject || u.group}</div>
      </div>
      
      {/* ЛОГІКА ВІДОБРАЖЕННЯ БЕЙДЖА */}
      {u.unread_count > 0 && (
        <div className="unread-badge">{u.unread_count}</div>
      )}
    </div>
  )

  return (
    <>
      <style>{css}</style>
      <div className="sidebar">
        <div className="sb-head">
          <div className="brand">Uni<span>Chat</span></div>
        </div>

        <div className="me-card">
          <div className="av" style={{ background: colorFor(me.id) }}>{initials(me.full_name)}</div>
          <div>
            <div className="me-name">{me.full_name?.split(' ').slice(0, 2).join(' ')}</div>
            <div className="me-role">{me.role === 'student' ? 'Студент' : 'Викладач'} · {me.group}</div>
          </div>
          <button className="out-btn" onClick={onLogout}>Вийти</button>
        </div>

        <div className="contacts">
          {others.length > 0 && <>
            <div className="sb-sec">
              {me.role === 'student' ? 'Викладачі' : 'Студенти'}
            </div>
            {others.map(renderContact)}
          </>}

          {classmates.length > 0 && <>
            <div className="sb-sec">Одногрупники</div>
            {classmates.map(renderContact)}
          </>}

          {otherStudents.length > 0 && <>
            <div className="sb-sec">Інші студенти</div>
            {otherStudents.map(renderContact)}
          </>}

          <div className="sb-sec">
            Групові чати
            <button className="sb-sec-btn" onClick={() => setShowModal(true)} title="Створити груповий чат">+</button>
          </div>
          {groups.map(g => (
            <div key={g.id}
              className={`ci ${selectedGroup?.id === g.id ? 'active' : ''}`}
              onClick={() => onSelectGroup(g)}>
              <div className="gav">👥</div>
              <div>
                <div className="ci-name">{g.name}</div>
                <div className="ci-sub">{g.members.length} учасників</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <CreateGroupModal
          users={users}
          onClose={() => setShowModal(false)}
          onCreate={handleServerCreate} 
        />
      )}
    </>
  )
}