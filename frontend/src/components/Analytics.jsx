import { useState, useEffect } from 'react'
import api from '../api'

const css = `
  .an-wrap { flex: 1; overflow-y: auto; padding: 24px; }
  .an-wrap::-webkit-scrollbar { width: 4px; }
  .an-wrap::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }
  .an-title { font-size: 21px; font-weight: 700; margin-bottom: 4px; }
  .an-sub { font-size: 13px; color: var(--muted2); margin-bottom: 26px; }
  .stats-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 26px; }
  .sc { background: var(--s1); border: 1px solid var(--border); border-radius: 16px; padding: 18px; }
  .sc-icon { font-size: 18px; margin-bottom: 10px; }
  .sc-val { font-size: 26px; font-weight: 700; line-height: 1; margin-bottom: 3px; }
  .sc-lbl { font-size: 12px; color: var(--muted2); }
  .sec-t { font-size: 10px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: var(--muted); margin-bottom: 12px; margin-top: 24px; }
  .tc { background: var(--s1); border: 1px solid var(--border); border-radius: 14px; padding: 16px 18px; margin-bottom: 10px; display: flex; align-items: center; gap: 14px; }
  .tc-stats { display: flex; gap: 18px; margin-left: auto; }
  .tcs { text-align: center; }
  .tcs-v { font-size: 15px; font-weight: 700; }
  .tcs-l { font-size: 10px; color: var(--muted2); margin-top: 1px; }
  .av { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: #fff; flex-shrink: 0; }
  .t-name { font-size: 14px; font-weight: 600; }
  .t-sub { font-size: 11px; color: var(--muted2); margin-top: 2px; }
  .act-chart { display: flex; align-items: flex-end; gap: 6px; height: 72px; margin-bottom: 5px; }
  .ab-w { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; height: 100%; justify-content: flex-end; }
  .ab { width: 100%; background: var(--accent); border-radius: 3px 3px 0 0; opacity: .65; min-height: 3px; transition: height .5s; }
  .act-days { display: flex; gap: 6px; }
  .act-d { flex: 1; text-align: center; font-size: 10px; color: var(--muted); }
  .bar-r { display: flex; align-items: center; gap: 10px; margin-bottom: 9px; }
  .bar-l { font-size: 12px; color: var(--muted2); width: 80px; flex-shrink: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bar-t { flex: 1; height: 5px; background: var(--s3); border-radius: 3px; overflow: hidden; }
  .bar-f { height: 100%; border-radius: 3px; transition: width .7s; }
  .bar-v { font-size: 12px; font-weight: 600; width: 40px; }
`

const COLORS = ['#6C5CE7','#C97B4B','#4F86C6','#6B9E78','#9B6B9E','#E17055','#00B894']
function colorFor(id) { return COLORS[id % COLORS.length] }
function initials(name = '') {
  const p = name.trim().split(' ')
  return p.length >= 2 ? (p[0][0] + p[1][0]).toUpperCase() : name.slice(0, 2).toUpperCase()
}

export default function Analytics({ me }) {
  const [stats, setStats] = useState(null)
  const [teachers, setTeachers] = useState([])
  const [activity, setActivity] = useState([])

  useEffect(() => {
    api.get('/api/analytics/me/').then(r => setStats(r.data))
    api.get('/api/analytics/teachers/').then(r => setTeachers(r.data))
    api.get('/api/analytics/activity/').then(r => setActivity(r.data))
  }, [])

  const maxAct = Math.max(...activity.map(a => a.count), 1)

  return (
    <>
      <style>{css}</style>
      <div className="an-wrap">
        <div className="an-title">Аналітика</div>
        <div className="an-sub">Статистика активності у системі UniChat</div>

        <div className="stats-grid">
          <div className="sc">
            <div className="sc-icon">💬</div>
            <div className="sc-val">{stats?.total_messages ?? '—'}</div>
            <div className="sc-lbl">Мої повідомлення</div>
          </div>
          <div className="sc">
            <div className="sc-icon">👥</div>
            <div className="sc-val">{stats?.unique_contacts ?? '—'}</div>
            <div className="sc-lbl">Мої контакти</div>
          </div>
          <div className="sc">
            <div className="sc-icon">📅</div>
            <div className="sc-val">{stats?.today_messages ?? '—'}</div>
            <div className="sc-lbl">Сьогодні</div>
          </div>
          <div className="sc">
            <div className="sc-icon">👨‍🏫</div>
            <div className="sc-val">{teachers.length}</div>
            <div className="sc-lbl">Викладачів</div>
          </div>
        </div>

        {activity.length > 0 && (
          <>
            <div className="sec-t">Активність за тиждень</div>
            <div className="act-chart">
              {activity.map((a, i) => (
                <div key={i} className="ab-w">
                  <div className="ab"
                    style={{ height: `${(a.count / maxAct) * 100}%` }} />
                </div>
              ))}
            </div>
            <div className="act-days">
              {activity.map((a, i) => (
                <div key={i} className="act-d">{a.day}</div>
              ))}
            </div>
          </>
        )}

        {teachers.length > 0 && (
          <>
            <div className="sec-t">Рейтинг викладачів</div>
            {teachers.map(t => (
              <div key={t.id} className="tc">
                <div className="av" style={{ background: colorFor(t.id) }}>
                  {initials(t.full_name)}
                </div>
                <div>
                  <div className="t-name">
                    {t.full_name?.split(' ').slice(0, 2).join(' ')}
                  </div>
                  <div className="t-sub">{t.subject || t.group}</div>
                </div>
                <div className="tc-stats">
                  <div className="tcs">
                    <div className="tcs-v">{t.total_messages}</div>
                    <div className="tcs-l">повідомл.</div>
                  </div>
                  <div className="tcs">
                    <div className="tcs-v">{t.unique_students}</div>
                    <div className="tcs-l">студентів</div>
                  </div>
                  {t.avg_response_minutes && (
                    <div className="tcs">
                      <div className="tcs-v">{t.avg_response_minutes}хв</div>
                      <div className="tcs-l">відповідь</div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            <div className="sec-t">Час відповіді</div>
            {teachers.filter(t => t.avg_response_minutes).map(t => {
              const pct = Math.min((t.avg_response_minutes / 30) * 100, 100)
              const col = t.avg_response_minutes < 10
                ? 'var(--green)'
                : t.avg_response_minutes < 20
                  ? 'var(--accent2)'
                  : '#E17055'
              return (
                <div key={t.id} className="bar-r">
                  <div className="bar-l">
                    {t.full_name?.split(' ')[0]}
                  </div>
                  <div className="bar-t">
                    <div className="bar-f"
                      style={{ width: `${pct}%`, background: col }} />
                  </div>
                  <div className="bar-v" style={{ color: col }}>
                    {t.avg_response_minutes}хв
                  </div>
                </div>
              )
            })}
          </>
        )}
      </div>
    </>
  )
}