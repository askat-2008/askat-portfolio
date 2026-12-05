import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LockKeyhole, Sparkles } from 'lucide-react';
import { api } from '../api.js';

export default function AdminLogin() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const result = await api('/auth/login', { method: 'POST', body: JSON.stringify(form) });
      if (result.user.role !== 'admin') { await api('/auth/logout', { method: 'POST' }); throw new Error('У этого аккаунта нет прав администратора.'); }
      navigate('/admin');
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  return <main className="auth-page"><div className="auth-glow"/><Link to="/" className="auth-back"><ArrowLeft size={16}/> Назад на сайт</Link><form className="auth-card" onSubmit={submit}>
    <div className="auth-icon"><LockKeyhole size={23}/></div><span className="eyebrow">PRIVATE AREA / 01</span><h1>С возвращением.</h1><p>Войдите, чтобы управлять своим портфолио.</p>
    <label>Email<input type="email" autoComplete="username" required value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} placeholder="admin@portfolio.local"/></label>
    <label>Пароль<input type="password" autoComplete="current-password" required value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} placeholder="Введите пароль"/></label>
    {error && <div className="form-error">{error}</div>}<button className="primary-button" disabled={busy}>{busy ? 'ВХОД…' : 'ВОЙТИ В ПАНЕЛЬ'} <Sparkles size={16}/></button>
    <small>Регистрация обычных пользователей не даёт доступ к админ-панели. <Link to="/register">Создать обычный аккаунт</Link></small>
  </form></main>;
}
