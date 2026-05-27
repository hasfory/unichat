import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import ChatWindow from '../components/ChatWindow'
import GroupChatWindow from '../components/GroupChatWindow'
import Analytics from '../components/Analytics'
import api from '../api'

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@300;400;500;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #0D0D12; --s1: #131318; --s2: #18181F; --s3: #1E1E27;
    --border: rgba(255,255,255,0.06); --border2: rgba(255,255,255,0.11);
    --text: #ECEAF6; --muted: #6B6980; --muted2: #9896AA;
    --accent: #6C5CE7; --accent2: #A29BFE; --green: #00B894;
    --font: 'Nunito', sans-serif;
  }
  body { font-family: var(--font); background: var(--bg); color: var(--text); height: 100vh; overflow: hidden; }
  .shell { display: flex; height: 100vh; }
  .main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
  .tabs-nav { display: flex; background: var(--s1); border-bottom: 1px solid var(--border); }
  .tn { padding: 14px 22px; background: none; border: none; color: var(--muted2); font-family: var(--font); font-size: 13px; font-weight: 500; cursor: pointer; position: relative; transition: color .15s; }
  .tn:hover { color: var(--text); }
  .tn.active { color: var(--text); font-weight: 600; }
  .tn.active::after { content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 2px; background: var(--accent2); }
  .no-chat { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; color: var(--muted); }
  .no-chat-icon { font-size: 38px; opacity: .25; }
`

export default function ChatPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('chat')
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [selectedGroup, setSelectedGroup] = useState(null)
  const me = JSON.parse(localStorage.getItem('user') || '{}')

  useEffect(() => {
    const loadUsers = () => {
      api.get('/api/users/')
        .then(res => setUsers(res.data))
        .catch(() => { localStorage.clear(); navigate('/login') })
    }
    loadUsers()
    const interval = setInterval(loadUsers, 3000)
    return () => clearInterval(interval)
  }, [navigate])

  const logout = () => { localStorage.clear(); navigate('/login') }

  const handleSelectUser = (u) => {
    setSelectedUser(u)
    setSelectedGroup(null)
    setTab('chat')

    setUsers(prevUsers => 
      prevUsers.map(user => user.id === u.id ? { ...user, unread_count: 0 } : user)
    )
  }

  const handleSelectGroup = (g) => {
    setSelectedGroup(g)
    setSelectedUser(null)
    setTab('chat')
  }

  const renderChat = () => {
    if (selectedGroup) return <GroupChatWindow me={me} group={selectedGroup} />
    if (selectedUser) return <ChatWindow me={me} selectedUser={selectedUser} />
    return (
      <div className="no-chat">
        <div className="no-chat-icon">💬</div>
        <div>Оберіть контакт або груповий чат</div>
      </div>
    )
  }

  return (
    <>
      <style>{css}</style>
      <div className="shell">
        <Sidebar
          me={me}
          users={users}
          selectedUser={selectedUser}
          selectedGroup={selectedGroup}
          onSelect={handleSelectUser}
          onSelectGroup={handleSelectGroup}
          onLogout={logout}
        />
        <div className="main">
          <div className="tabs-nav">
            <button className={`tn ${tab === 'chat' ? 'active' : ''}`} onClick={() => setTab('chat')}>
              Повідомлення
            </button>
            <button className={`tn ${tab === 'analytics' ? 'active' : ''}`} onClick={() => setTab('analytics')}>
              Аналітика
            </button>
          </div>
          {tab === 'analytics' ? <Analytics me={me} /> : renderChat()}
        </div>
      </div>
    </>
  )
}