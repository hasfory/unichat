import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@300;400;500;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #0D0D12; --s1: #131318; --s2: #18181F; --s3: #1E1E27;
    --border: rgba(255,255,255,0.06); --border2: rgba(255,255,255,0.11);
    --text: #ECEAF6; --muted: #6B6980; --muted2: #9896AA;
    --accent: #6C5CE7; --accent2: #A29BFE; --red: #E17055;
    --font: 'Nunito', sans-serif;
  }
  body { font-family: var(--font); background: var(--bg); color: var(--text); }
  .wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; }
  .card { background: var(--s1); border: 1px solid var(--border2); border-radius: 20px; padding: 36px 40px; width: 440px; }
  .brand { font-size: 22px; font-weight: 700; margin-bottom: 4px; }
  .brand span { color: var(--accent2); }
  .sub { font-size: 13px; color: var(--muted2); margin-bottom: 28px; }
  .tabs { display: flex; background: var(--s3); border-radius: 12px; padding: 3px; margin-bottom: 24px; gap: 3px; }
  .tab { flex: 1; padding: 9px; border: none; background: none; color: var(--muted2); font-family: var(--font); font-size: 13px; font-weight: 500; border-radius: 10px; cursor: pointer; transition: all .18s; }
  .tab.active { background: var(--s1); color: var(--text); }
  .field { margin-bottom: 14px; position: relative; }
  .field label { display: block; font-size: 11px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; color: var(--muted2); margin-bottom: 7px; }
  .field input, .field select { width: 100%; padding: 11px 14px; background: var(--s3); border: 1px solid var(--border); border-radius: 11px; color: var(--text); font-family: var(--font); font-size: 14px; outline: none; transition: border-color .15s; }
  .field input:focus, .field select:focus { border-color: var(--accent); }
  .field input::placeholder { color: var(--muted); }
  .field select option { background: var(--s3); }
  
  .field input.has-error, .field select.has-error { border-color: var(--red); }
  .field-error-text { color: var(--red); font-size: 11px; margin-top: 5px; font-weight: 500; }
  
  .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .btn { width: 100%; padding: 13px; background: var(--accent); border: none; border-radius: 12px; color: #fff; font-family: var(--font); font-size: 14px; font-weight: 600; cursor: pointer; transition: all .18s; margin-top: 4px; }
  .btn:hover { background: var(--accent2); transform: translateY(-1px); }
  .btn:disabled { opacity: .5; cursor: not-allowed; transform: none; }
  .err { background: rgba(225,112,85,0.12); border: 1px solid rgba(225,112,85,0.3); color: var(--red); border-radius: 10px; padding: 10px 14px; font-size: 13px; margin-bottom: 14px; }
  .hint { font-size: 12px; color: var(--muted); text-align: center; margin-top: 14px; }
  .hint span { color: var(--accent2); cursor: pointer; font-weight: 600; }
`

const InputField = ({ label, type = "text", value, error, onChange, placeholder, onEnter }) => (
  <div className="field">
    <label>{label}</label>
    <input 
      type={type} 
      placeholder={placeholder}
      className={error ? 'has-error' : ''}
      value={value} 
      onChange={onChange}
      onKeyDown={e => e.key === 'Enter' && onEnter && onEnter()}
    />
    {error && <div className="field-error-text">{error}</div>}
  </div>
)

export default function LoginPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('reg')
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const [form, setForm] = useState({
    full_name: '', email: '', password: '', group: '', role: 'student', subject: ''
  })

  const set = (k, v) => {
    setForm(p => ({ ...p, [k]: v }))
    if (errors[k]) setErrors(prev => ({ ...prev, [k]: null }))
    setServerError('')
  }

  const validateLogin = () => {
    const newErrors = {}
    if (!form.email.trim()) newErrors.email = 'Пошта обовʼязкова'
    else if (!form.email.includes('@')) newErrors.email = 'Невірний формат пошти'
    if (!form.password) newErrors.password = 'Введіть пароль'
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateRegister = () => {
    const newErrors = {}
    if (!form.full_name.trim()) newErrors.full_name = 'ПІБ обовʼязково'
    else if (form.full_name.trim().split(' ').length < 2) newErrors.full_name = 'Введіть Прізвище та Імʼя'

    if (!form.email.trim()) newErrors.email = 'Пошта обовʼязкова'
    else if (!form.email.includes('@')) newErrors.email = 'Невірний формат пошти'

    if (!form.group.trim()) newErrors.group = 'Група обовʼязкова'
    
    if (!form.password) newErrors.password = 'Пароль обовʼязковий'
    else if (form.password.length < 4) newErrors.password = 'Мінімум 4 символи'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const doLogin = async () => {
    if (!validateLogin()) return
    
    setServerError(''); setLoading(true)
    try {
      const res = await api.post('/api/auth/login/', {
        email: form.email,
        password: form.password,
      })
      localStorage.setItem('access_token', res.data.access)
      localStorage.setItem('refresh_token', res.data.refresh)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      navigate('/chat')
    } catch (e) {
      setServerError(e.response?.data?.error || 'Помилка входу')
    } finally {
      setLoading(false)
    }
  }

  const doRegister = async () => {
    if (!validateRegister()) return

    setServerError(''); setLoading(true)
    try {
      const res = await api.post('/api/auth/register/', form)
      localStorage.setItem('access_token', res.data.access)
      localStorage.setItem('refresh_token', res.data.refresh)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      navigate('/chat')
    } catch (e) {
      const serverErrs = e.response?.data
      if (serverErrs) {
        if (serverErrs.email) {
            setErrors(prev => ({ ...prev, email: 'Ця пошта вже зареєстрована' }))
        } else {
            const first = Object.values(serverErrs)[0]
            setServerError(Array.isArray(first) ? first[0] : first)
        }
      } else {
        setServerError('Помилка зʼєднання з сервером')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <style>{css}</style>
      <div className="wrap">
        <div className="card">
          <div className="brand">Uni<span>Chat</span></div>
          <div className="sub">Система обміну службової інформації</div>

          <div className="tabs">
            <button className={`tab ${tab === 'login' ? 'active' : ''}`}
              onClick={() => { setTab('login'); setServerError(''); setErrors({}) }}>Вхід</button>
            <button className={`tab ${tab === 'reg' ? 'active' : ''}`}
              onClick={() => { setTab('reg'); setServerError(''); setErrors({}) }}>Реєстрація</button>
          </div>

          {serverError && <div className="err">{serverError}</div>}

          {tab === 'login' ? (
            <>
              <InputField 
                label="Електронна пошта" 
                value={form.email} 
                error={errors.email} 
                onChange={e => set('email', e.target.value)} 
                placeholder="your@email.com" 
                onEnter={doLogin} 
              />
              <InputField 
                label="Пароль" 
                type="password" 
                value={form.password} 
                error={errors.password} 
                onChange={e => set('password', e.target.value)} 
                placeholder="Введіть пароль" 
                onEnter={doLogin} 
              />
              
              <button className="btn" onClick={doLogin} disabled={loading}>
                {loading ? 'Завантаження...' : 'Увійти'}
              </button>
              <div className="hint">
                Немає акаунту? <span onClick={() => { setTab('reg'); setErrors({}) }}>Зареєструватись</span>
              </div>
            </>
          ) : (
            <>
              <InputField 
                label="ПІБ" 
                value={form.full_name} 
                error={errors.full_name} 
                onChange={e => set('full_name', e.target.value)} 
                placeholder="Коваль Олена Іванівна" 
              />
              <InputField 
                label="Електронна пошта" 
                value={form.email} 
                error={errors.email} 
                onChange={e => set('email', e.target.value)} 
                placeholder="your@email.com" 
              />
              
              <div className="row2">
             <div className="field">
         <label>{form.role === 'student' ? 'Група' : 'Кафедра'}</label>
    <input
      placeholder={form.role === 'student' ? 'ТК-31' : 'Кафедра теоретичної кібернетики'}
      value={form.group}
      onChange={e => set('group', e.target.value)}
    />
  </div>
  <div className="field">
    <label>Роль</label>
    <select value={form.role} onChange={e => set('role', e.target.value)}>
      <option value="student">Студент</option>
      <option value="teacher">Викладач</option>
    </select>
  </div>
</div>

              
              <InputField 
                label="Пароль" 
                type="password" 
                value={form.password} 
                error={errors.password} 
                onChange={e => set('password', e.target.value)} 
                placeholder="Мінімум 4 символи" 
              />

              <button className="btn" onClick={doRegister} disabled={loading}>
                {loading ? 'Завантаження...' : 'Створити акаунт'}
              </button>
              <div className="hint">
                Вже є акаунт? <span onClick={() => { setTab('login'); setErrors({}) }}>Увійти</span>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}