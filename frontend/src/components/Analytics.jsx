import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import api from '../api'

const css = `
  .analytics-wrap { padding: 32px; flex: 1; overflow-y: auto; }
  .page-title { font-size: 24px; font-weight: 700; margin-bottom: 6px; }
  .page-sub { font-size: 14px; color: var(--muted); margin-bottom: 32px; }
  
  .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 32px; }
  .stat-card { background: var(--s1); border: 1px solid var(--border); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
  .stat-icon { font-size: 22px; background: var(--s3); width: 42px; height: 42px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
  .stat-val { font-size: 26px; font-weight: 700; line-height: 1; }
  .stat-val span { font-size: 14px; color: var(--muted2); font-weight: 500; margin-left: 6px; }
  .stat-label { font-size: 12px; color: var(--muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
  .stat-name { font-size: 14px; color: var(--text); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  .chart-section { background: var(--s1); border: 1px solid var(--border); border-radius: 16px; padding: 24px; margin-bottom: 32px; }
  .section-title { font-size: 16px; font-weight: 700; margin-bottom: 24px; }

  .ratings-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 40px; }
  .rating-card { background: var(--s1); border: 1px solid var(--border); border-radius: 16px; padding: 24px; }
  
  .r-item { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid var(--border2); }
  .r-item:last-child { border-bottom: none; padding-bottom: 0; }
  .r-teacher { display: flex; align-items: center; gap: 12px; }
  .r-num { font-size: 14px; font-weight: 700; color: var(--muted2); width: 16px; }
  .r-name { font-size: 14px; font-weight: 600; }
  .r-sub { font-size: 11px; color: var(--muted); }
  .r-score { font-size: 14px; font-weight: 700; color: var(--accent2); background: rgba(162,155,254,0.1); padding: 4px 10px; border-radius: 8px; }
`

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: 'var(--s2)', border: '1px solid var(--border)', padding: '8px 12px', borderRadius: '8px', fontSize: '13px' }}>
        <span style={{ color: 'var(--muted2)' }}>Надіслано: </span>
        <span style={{ fontWeight: 700 }}>{payload[0].value}</span>
      </div>
    );
  }
  return null;
}

export default function Analytics() {
  const [stats, setStats] = useState(null)
  const [activity, setActivity] = useState([])
  const [teachers, setTeachers] = useState([])

  useEffect(() => {
    Promise.all([
      api.get('/api/analytics/me/'),
      api.get('/api/analytics/activity/'),
      api.get('/api/analytics/teachers/')
    ]).then(([resStats, resActivity, resTeachers]) => {
      setStats(resStats.data)
      setActivity(resActivity.data)
      setTeachers(resTeachers.data)
    }).catch(err => console.error("Помилка завантаження аналітики", err))
  }, [])

  if (!stats) return <div style={{ padding: 40, color: 'var(--muted)' }}>Завантаження аналітики...</div>

  // Сортуємо викладачів для двох різних топів
  const topPopular = [...teachers].sort((a, b) => b.popularity - a.popularity).slice(0, 5)
  
  // Для часу відповіді беремо тільки тих, хто хоч раз відповідав (avg_time > 0)
  const topFastest = [...teachers]
    .filter(t => t.avg_response_time_sec > 0)
    .sort((a, b) => a.avg_response_time_sec - b.avg_response_time_sec)
    .slice(0, 5)

  return (
    <>
      <style>{css}</style>
      <div className="analytics-wrap">
        <div className="page-title">Моя статистика</div>
        <div className="page-sub">Огляд вашої активності в системі UniChat</div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📨</div>
            <div>
              <div className="stat-val">{stats.total_sent}</div>
              <div className="stat-label">Всього повідомлень</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">☀️</div>
            <div>
              <div className="stat-val">{stats.today_sent}</div>
              <div className="stat-label">Надіслано сьогодні</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">👨‍🏫</div>
            <div>
              <div className="stat-name">{stats.top_teacher.name.split(' ').slice(0, 2).join(' ')}</div>
              <div className="stat-label" style={{ marginTop: 4 }}>
              Викладач, якому я пишу найчастіше <span style={{ textTransform: 'none', color: 'var(--accent2)' }}>({stats.top_teacher.count} пов.)</span>
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🎓</div>
            <div>
              <div className="stat-name">{stats.top_student.name.split(' ').slice(0, 2).join(' ')}</div>
              <div className="stat-label" style={{ marginTop: 4 }}>
              Студент, якому я пишу найчастіше <span style={{ textTransform: 'none', color: 'var(--accent2)' }}>({stats.top_student.count} пов.)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="chart-section">
          <div className="section-title">Активність за останній тиждень</div>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={activity}>
                <XAxis dataKey="day" stroke="var(--muted2)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted2)" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="count" fill="var(--accent)" radius={[4, 4, 0, 0]} maxBarSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ЗАГАЛЬНІ РЕЙТИНГИ ВИКЛАДАЧІВ */}
        <div className="ratings-grid">
          
          <div className="rating-card">
            <div className="section-title" style={{ marginBottom: 16 }}>🔥 Найпопулярніші викладачі</div>
            <div className="page-sub" style={{ marginBottom: 16, marginTop: -12 }}>За кількістю отриманих повідомлень</div>
            
            {topPopular.length > 0 ? topPopular.map((t, idx) => (
              <div key={t.id} className="r-item">
                <div className="r-teacher">
                  <div className="r-num">{idx + 1}</div>
                  <div>
                    <div className="r-name">{t.full_name}</div>
                    <div className="r-sub">{t.subject}</div>
                  </div>
                </div>
                <div className="r-score">{t.popularity} <span style={{fontSize: 10, fontWeight: 500}}>пов.</span></div>
              </div>
            )) : <div className="r-sub">Даних ще немає</div>}
          </div>

          <div className="rating-card">
            <div className="section-title" style={{ marginBottom: 16 }}>⚡ Швидкість відповіді</div>
            <div className="page-sub" style={{ marginBottom: 16, marginTop: -12 }}>Середній час очікування відповіді</div>
            
            {topFastest.length > 0 ? topFastest.map((t, idx) => (
              <div key={t.id} className="r-item">
                <div className="r-teacher">
                  <div className="r-num">{idx + 1}</div>
                  <div>
                    <div className="r-name">{t.full_name}</div>
                    <div className="r-sub">{t.subject}</div>
                  </div>
                </div>
                <div className="r-score" style={{ background: 'rgba(0, 184, 148, 0.1)', color: 'var(--green)' }}>
                  {t.avg_response_time}
                </div>
              </div>
            )) : <div className="r-sub">Даних ще немає</div>}
          </div>

        </div>

      </div>
    </>
  )
}