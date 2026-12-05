import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserRoundPlus } from 'lucide-react';
import { api } from '../api.js';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault(); setError(''); setDone(false);
    try { await api('/auth/register', { method: 'POST', body: JSON.stringify(form) }); setDone(true); setTimeout(()=>navigate('/'), 900); }
    catch (e) { setError(e.message); }
  }
  return <main className="auth-page"><Link to="/" className="auth-back"><ArrowLeft size={16}/> На главную</Link><form className="auth-card" onSubmit={submit}>
    <div className="auth-icon"><UserRoundPlus size={23}/></div><span className="eyebrow">CREATE ACCOUNT</span><h1>Создать аккаунт.</h1><p>Обычный пользовательский аккаунт. Он не открывает панель администратора.</p>
    <label>Имя<input required minLength="2" maxLength="60" value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})}/></label>
    <label>Email<input type="email" required value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})}/></label>
    <label>Пароль<input type="password" required minLength="10" maxLength="72" value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} placeholder="Минимум 10 символов"/></label>
    {error && <div className="form-error">{error}</div>}{done && <div className="form-success">Аккаунт создан. Перенаправляем…</div>}<button className="primary-button">ЗАРЕГИСТРИРОВАТЬСЯ <UserRoundPlus size={16}/></button>
    <small>Уже есть аккаунт? <Link to="/admin/login">Войти</Link></small>
  </form></main>;
}
