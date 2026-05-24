const COLORS = ['#6C5CE7','#C97B4B','#4F86C6','#6B9E78','#9B6B9E','#E17055','#00B894']

function initials(name = '') {
  const p = name.trim().split(' ')
  return p.length >= 2 ? (p[0][0] + p[1][0]).toUpperCase() : name.slice(0, 2).toUpperCase()
}

function colorFor(id) { return COLORS[id % COLORS.length] }

const css = `
  .sidebar { width: 270px; flex-shrink: 0; background: var(--s1); border-right: 1px solid var(--border); display: flex; flex-direction: column; }
  .sb-head { padding: 18px 16px 14px; border-bottom: 1px solid var(--border); }
  .brand { font-size: 17px; font-weight: 700; }
  .brand span { color: var(--accent2); }
  .me-card { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--border); background: var(--s2); }
  .av { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: #fff; flex-shrink: 0; }
  .me-name { font-size: 13px; font-weight: 600; }
  .me-role { font-size: 11px; color: var(--muted2); margin-top: 1px; }
  .out-btn { margin-left: auto; background: none; border: 1px solid var(--border); color: var(--muted2); font-size: 11px; padding: 4px 8px; border-radius: 7px; cursor: pointer; font-family: var(--font); transition: all .15s; }
  .out-btn:hover { color: var(--text); border-color: var(--border2); }
  .sb-sec { padding: 12px 16px 6px; font-size: 10px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: var(--muted); }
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
`

export default function Sidebar({ me, users, selectedUser, onSelect, onLogout }) {
  const others = users.filter(u => u.role !== me.role)
  const classmates = users.filter(u => u.role === me.role && u.group === me.group)
  const otherStudents = users.filter(u => u.role === me.role && u.group !== me.group)

  return (
    <>
      <style>{css}</style>
      <div className="sidebar">
        <div className="sb-head">
          <div className="brand">Uni<span>Chat</span></div>
        </div>

        <div className="me-card">
          <div className="av" style={{ background: colorFor(me.id) }}>
            {initials(me.full_name)}
          </div>
          <div>
            <div className="me-name">
              {me.full_name?.split(' ').slice(0, 2).join(' ')}
            </div>
            <div className="me-role">
              {me.role === 'student' ? 'Студент' : 'Викладач'} · {me.group}
            </div>
          </div>
          <button className="out-btn" onClick={onLogout}>Вийти</button>
        </div>

        <div className="contacts">
          {others.length > 0 && (
            <>
              <div className="sb-sec">
                {me.role === 'student' ? 'Викладачі' : 'Студенти'}
              </div>
              {others.map(u => (
                <div key={u.id}
                  className={`ci ${selectedUser?.id === u.id ? 'active' : ''}`}
                  onClick={() => onSelect(u)}>
                  <div style={{ position: 'relative' }}>
                    <div className="av" style={{ background: colorFor(u.id) }}>
                      {initials(u.full_name)}
                    </div>
                    <div className="dot" style={{ position: 'absolute', bottom: -1, right: -1 }} />
                  </div>
                  <div>
                    <div className="ci-name">
                      {u.full_name?.split(' ').slice(0, 2).join(' ')}
                    </div>
                    <div className="ci-sub">{u.subject || u.group}</div>
                  </div>
                </div>
              ))}
            </>
          )}

          {classmates.length > 0 && (
  <>
    <div className="sb-sec">Одногрупники</div>
    {classmates.map(u => (
      <div key={u.id}
        className={`ci ${selectedUser?.id === u.id ? 'active' : ''}`}
        onClick={() => onSelect(u)}>
        <div className="av" style={{ background: colorFor(u.id) }}>
          {initials(u.full_name)}
        </div>
        <div>
          <div className="ci-name">
            {u.full_name?.split(' ').slice(0, 2).join(' ')}
          </div>
          <div className="ci-sub">{u.group}</div>
        </div>
      </div>
    ))}
  </>
)}

{otherStudents.length > 0 && (
  <>
    <div className="sb-sec">Інші студенти</div>
    {otherStudents.map(u => (
      <div key={u.id}
        className={`ci ${selectedUser?.id === u.id ? 'active' : ''}`}
        onClick={() => onSelect(u)}>
        <div className="av" style={{ background: colorFor(u.id) }}>
          {initials(u.full_name)}
        </div>
        <div>
          <div className="ci-name">
            {u.full_name?.split(' ').slice(0, 2).join(' ')}
          </div>
          <div className="ci-sub">{u.group}</div>
        </div>
      </div>
    ))}
  </>
)}
        </div>
      </div>
    </>
  )
}