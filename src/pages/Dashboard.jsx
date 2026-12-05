import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight, Contact, FolderKanban, ImagePlus, LogOut, Pencil, Plus,
  Save, Settings, ShieldCheck, Trash2, Users, Video, X, UserRound, Wrench
} from 'lucide-react';
import { api } from '../api.js';

const blankForm = { title: '', category: 'VISUAL IDENTITY', year: String(new Date().getFullYear()), description: '', tags: '', featured: false };

const DEFAULT_SITE_SETTINGS = {
  about: {
    role: 'GRAPHIC DESIGNER · VIDEO EDITOR · MOTION DESIGNER',
    headline: 'Создаю визуальные истории и цифровые впечатления.',
    description: 'Мне интересны графический дизайн, видеомонтаж, анимация и визуальные эксперименты. Здесь собраны проекты, в которых я развиваю идеи через форму, типографику, цвет и движение.',
    location: ''
  },
  contacts: {
    email: '', phone: '', telegram: '', instagram: '', behance: '', website: '', address: '', note: 'Открыт к интересным проектам и сотрудничеству.'
  },
  tools: ['Adobe After Effects', 'Adobe Photoshop', 'Adobe Illustrator', 'Figma', 'Canva']
};

function mergeSettings(value) {
  return {
    about: { ...DEFAULT_SITE_SETTINGS.about, ...(value?.about || {}) },
    contacts: { ...DEFAULT_SITE_SETTINGS.contacts, ...(value?.contacts || {}) },
    tools: Array.isArray(value?.tools) ? value.tools : DEFAULT_SITE_SETTINGS.tools
  };
}

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({ projects: 0, featured: 0, users: 0 });
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState('projects');
  const [settingsSection, setSettingsSection] = useState('about');
  const [siteSettings, setSiteSettings] = useState(DEFAULT_SITE_SETTINGS);
  const [settingsDraft, setSettingsDraft] = useState(DEFAULT_SITE_SETTINGS);
  const [form, setForm] = useState(blankForm);
  const [editing, setEditing] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState('');
  const [removeVideo, setRemoveVideo] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();

  async function loadDashboard() {
    const [projectsData, statsData, usersData, settingsData] = await Promise.all([
      api('/projects'), api('/admin/stats'), api('/admin/users'),
      api('/settings').catch(() => ({ settings: DEFAULT_SITE_SETTINGS }))
    ]);
    setProjects(projectsData.projects || []);
    setStats(statsData.stats || { projects: 0, featured: 0, users: 0 });
    setUsers(usersData.users || []);
    const nextSettings = mergeSettings(settingsData.settings);
    setSiteSettings(nextSettings);
    setSettingsDraft(nextSettings);
  }

  useEffect(() => {
    let alive = true;
    api('/auth/me').then(async ({ user: current }) => {
      if (current.role !== 'admin') throw new Error('Нет доступа');
      if (alive) setUser(current);
      await loadDashboard();
    }).catch(() => navigate('/admin/login', { replace: true })).finally(() => { if (alive) setChecking(false); });
    return () => { alive = false; };
  }, [navigate]);

  const previewUrl = useMemo(() => preview || (editing?.coverImage || ''), [preview, editing]);

  function openCreate() {
    setEditing(null); setForm(blankForm); setFile(null); setPreview(''); setVideoFile(null); setVideoPreview(''); setRemoveVideo(false); setError(''); setMessage(''); setShowForm(true);
  }
  function openEdit(project) {
    setEditing(project); setForm({ title: project.title, category: project.category, year: project.year, description: project.description, tags: (project.tags || []).join(', '), featured: project.featured });
    setFile(null); setPreview(''); setVideoFile(null); setVideoPreview(''); setRemoveVideo(false); setError(''); setMessage(''); setShowForm(true);
  }
  function onFileChange(event) {
    const next = event.target.files?.[0] || null;
    setFile(next); setPreview(next ? URL.createObjectURL(next) : '');
  }
  function onVideoChange(event) {
    const next = event.target.files?.[0] || null;
    setVideoFile(next); setVideoPreview(next ? URL.createObjectURL(next) : ''); setRemoveVideo(false);
  }
  async function saveProject(event) {
    event.preventDefault(); setError(''); setMessage(''); setBusy(true);
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, String(value)));
    if (file) body.append('cover', file);
    if (videoFile) body.append('video', videoFile);
    body.append('removeVideo', String(removeVideo));
    try {
      await api(editing ? `/admin/projects/${editing.id}` : '/admin/projects', { method: editing ? 'PUT' : 'POST', body });
      await loadDashboard(); setShowForm(false); setMessage(editing ? 'Изменения сохранены.' : 'Проект добавлен.'); setEditing(null); setFile(null); setPreview(''); setVideoFile(null); setVideoPreview(''); setRemoveVideo(false);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function deleteProject(project) {
    if (!window.confirm(`Удалить проект «${project.title}»?`)) return;
    try { await api(`/admin/projects/${project.id}`, { method: 'DELETE' }); await loadDashboard(); setMessage('Проект удалён.'); }
    catch (e) { setError(e.message); }
  }

  function updateSettings(group, key, value) {
    setSettingsDraft((current) => ({ ...current, [group]: { ...current[group], [key]: value } }));
  }

  async function saveSettings(event) {
    event.preventDefault(); setError(''); setMessage(''); setBusy(true);
    try {
      const payload = {
        about: settingsDraft.about,
        contacts: settingsDraft.contacts,
        tools: settingsDraft.tools.map((item) => String(item).trim()).filter(Boolean)
      };
      const data = await api('/admin/settings', { method: 'PUT', body: JSON.stringify(payload) });
      const saved = mergeSettings(data.settings || payload);
      setSiteSettings(saved); setSettingsDraft(saved); setMessage('Информация на сайте обновлена.');
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function logout() {
    try { await api('/auth/logout', { method: 'POST' }); } finally { navigate('/admin/login'); }
  }

  if (checking || !user) return <main className="admin-loading">ПРОВЕРКА ДОСТУПА…</main>;

  const pageTitle = tab === 'projects' ? 'Управление проектами' : tab === 'users' ? 'Пользователи' : 'Настройки сайта';

  return <main className="admin-layout">
    <aside className="admin-sidebar">
      <Link to="/" className="admin-brand"><span>A</span> ASKAT / ADMIN</Link>
      <div className="admin-user"><div className="admin-avatar">{user.name.slice(0,1).toUpperCase()}</div><div><strong>{user.name}</strong><small>ADMINISTRATOR</small></div></div>
      <div className="admin-menu-label">WORKSPACE</div>
      <button className={`admin-menu-item ${tab === 'projects' ? 'active' : ''}`} onClick={() => { setTab('projects'); setShowForm(false); setError(''); }}><FolderKanban size={17}/> Проекты <span>{projects.length}</span></button>
      <button className={`admin-menu-item ${tab === 'settings' ? 'active' : ''}`} onClick={() => { setTab('settings'); setShowForm(false); setError(''); }}><Settings size={17}/> Содержание сайта</button>
      <button className={`admin-menu-item ${tab === 'users' ? 'active' : ''}`} onClick={() => { setTab('users'); setShowForm(false); setError(''); }}><Users size={17}/> Пользователи <span>{users.length}</span></button>
      <div className="admin-sidebar-bottom"><Link to="/" target="_blank">Открыть сайт <ArrowUpRight size={15}/></Link><button onClick={logout}><LogOut size={16}/> Выйти</button></div>
    </aside>

    <section className="admin-main">
      <header className="admin-topbar"><div><span className="eyebrow">DASHBOARD / CONTENT MANAGER</span><h1>{pageTitle}</h1></div><Link to="/" className="view-site">Смотреть сайт <ArrowUpRight size={15}/></Link></header>
      {message && <div className="admin-success">{message}<button onClick={() => setMessage('')}><X size={14}/></button></div>}
      {error && !showForm && <div className="admin-error">{error}<button onClick={() => setError('')}><X size={14}/></button></div>}

      {tab === 'projects' && <>
        <div className="stat-grid"><div className="stat-card"><span>ВСЕ ПРОЕКТЫ</span><strong>{stats.projects}</strong><FolderKanban size={19}/></div><div className="stat-card"><span>ИЗБРАННОЕ</span><strong>{stats.featured}</strong><ShieldCheck size={19}/></div><div className="stat-card"><span>АККАУНТЫ</span><strong>{stats.users}</strong><Users size={19}/></div></div>
        <div className="admin-section-title"><div><span className="eyebrow">CONTENT / LIBRARY</span><h2>Все проекты <small>{projects.length}</small></h2></div><button className="admin-add-button" onClick={openCreate}><Plus size={17}/> Добавить проект</button></div>
        <div className="admin-project-list">{projects.map((project) => <article className="admin-project-row" key={project.id}><div className="admin-project-thumb">{project.coverImage ? <img src={project.coverImage} alt=""/> : project.videoUrl ? <video src={project.videoUrl} muted playsInline preload="metadata"/> : <span>{project.title.slice(0,1)}</span>}</div><div className="admin-project-info"><strong>{project.title}</strong><small>{project.category} · {project.year}{project.videoUrl ? ' · VIDEO' : ''}</small></div><div className="admin-project-status">{project.featured ? 'FEATURED' : 'PUBLISHED'}</div><button className="icon-button" onClick={() => openEdit(project)} aria-label="Редактировать"><Pencil size={16}/></button><button className="icon-button danger" onClick={() => deleteProject(project)} aria-label="Удалить"><Trash2 size={16}/></button></article>)}</div>
      </>}

      {tab === 'settings' && <div className="site-settings-panel">
        <div className="settings-tabs" role="tablist" aria-label="Настройки содержания сайта">
          <button type="button" className={settingsSection === 'about' ? 'active' : ''} onClick={() => setSettingsSection('about')}><UserRound size={16}/> Обо мне</button>
          <button type="button" className={settingsSection === 'contacts' ? 'active' : ''} onClick={() => setSettingsSection('contacts')}><Contact size={16}/> Контакты</button>
          <button type="button" className={settingsSection === 'tools' ? 'active' : ''} onClick={() => setSettingsSection('tools')}><Wrench size={16}/> Программы</button>
        </div>
        <form className="settings-form" onSubmit={saveSettings}>
          {settingsSection === 'about' && <>
            <div className="settings-form-heading"><span className="eyebrow">PUBLIC PAGE / ABOUT</span><h2>Информация обо мне</h2><p>Этот текст появится в разделе «Обо мне» на главной странице.</p></div>
            <label>Профессия или короткая подпись<input maxLength="120" value={settingsDraft.about.role} onChange={(e) => updateSettings('about', 'role', e.target.value)} placeholder="Графический дизайнер · Видеомонтажёр"/></label>
            <label>Заголовок обо мне<input maxLength="180" value={settingsDraft.about.headline} onChange={(e) => updateSettings('about', 'headline', e.target.value)} placeholder="Напиши пару слов о себе"/></label>
            <label>Описание<textarea rows="6" maxLength="2500" value={settingsDraft.about.description} onChange={(e) => updateSettings('about', 'description', e.target.value)} placeholder="Расскажи о себе, интересах и том, какие проекты создаёшь"/></label>
            <label>Город или местоположение<input maxLength="120" value={settingsDraft.about.location} onChange={(e) => updateSettings('about', 'location', e.target.value)} placeholder="Например, Кыргызстан"/></label>
          </>}
          {settingsSection === 'contacts' && <>
            <div className="settings-form-heading"><span className="eyebrow">PUBLIC PAGE / CONTACT</span><h2>Контактная информация</h2><p>Оставь только те способы связи, которыми хочешь поделиться публично. Пустые поля на сайте не показываются.</p></div>
            <label>Email<input type="email" maxLength="160" value={settingsDraft.contacts.email} onChange={(e) => updateSettings('contacts', 'email', e.target.value)} placeholder="name@example.com"/></label>
            <label>Телефон<input maxLength="60" value={settingsDraft.contacts.phone} onChange={(e) => updateSettings('contacts', 'phone', e.target.value)} placeholder="+996 ..."/></label>
            <div className="form-two-col"><label>Telegram<input maxLength="180" value={settingsDraft.contacts.telegram} onChange={(e) => updateSettings('contacts', 'telegram', e.target.value)} placeholder="@username или ссылка"/></label><label>Instagram<input maxLength="180" value={settingsDraft.contacts.instagram} onChange={(e) => updateSettings('contacts', 'instagram', e.target.value)} placeholder="@username или ссылка"/></label></div>
            <label>Behance<input maxLength="180" value={settingsDraft.contacts.behance} onChange={(e) => updateSettings('contacts', 'behance', e.target.value)} placeholder="Профиль Behance или ссылка"/></label>
            <label>Другой сайт или ссылка<input maxLength="240" value={settingsDraft.contacts.website} onChange={(e) => updateSettings('contacts', 'website', e.target.value)} placeholder="https://..."/></label>
            <label>Адрес / город<input maxLength="240" value={settingsDraft.contacts.address} onChange={(e) => updateSettings('contacts', 'address', e.target.value)} placeholder="Город, страна или адрес для встреч"/></label>
            <label>Дополнительное сообщение<textarea rows="3" maxLength="500" value={settingsDraft.contacts.note} onChange={(e) => updateSettings('contacts', 'note', e.target.value)} placeholder="Например: открыт к сотрудничеству"/></label>
          </>}
          {settingsSection === 'tools' && <>
            <div className="settings-form-heading"><span className="eyebrow">PUBLIC PAGE / SOFTWARE</span><h2>Программы и инструменты</h2><p>Каждая программа с новой строки. На сайте они появятся отдельными аккуратными плашками.</p></div>
            <label>Список программ<textarea rows="8" maxLength="1200" value={settingsDraft.tools.join('\n')} onChange={(e) => setSettingsDraft((current) => ({ ...current, tools: e.target.value.split('\n').slice(0, 20) }))} placeholder={'Adobe After Effects\nAdobe Photoshop\nAdobe Illustrator\nFigma\nCanva'}/></label>
            <small className="settings-hint">Можно добавлять или удалять программы. Не указывай инструменты, которыми не пользуешься.</small>
          </>}
          <div className="settings-save-row"><span>Сохраняется в базе данных и сразу отображается на сайте.</span><button className="primary-button" disabled={busy}>{busy ? 'СОХРАНЕНИЕ…' : 'СОХРАНИТЬ ИЗМЕНЕНИЯ'} <Save size={16}/></button></div>
        </form>
      </div>}

      {tab === 'users' && <div className="admin-users-card"><div className="admin-section-title"><div><span className="eyebrow">ACCOUNTS / ACCESS</span><h2>Последние аккаунты</h2></div></div><div className="user-table"><div className="user-table-head"><span>ПОЛЬЗОВАТЕЛЬ</span><span>РОЛЬ</span><span>ДАТА СОЗДАНИЯ</span></div>{users.map((item) => <div className="user-table-row" key={item.id}><div><strong>{item.name}</strong><small>{item.email}</small></div><span className={item.role === 'admin' ? 'role-admin' : 'role-user'}>{item.role}</span><time>{new Date(item.created_at.replace(' ', 'T') + 'Z').toLocaleDateString('ru-RU')}</time></div>)}</div></div>}
    </section>

    {showForm && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}><form className="project-modal" onSubmit={saveProject}>
      <div className="modal-heading"><div><span className="eyebrow">CONTENT / EDITOR</span><h2>{editing ? 'Редактировать проект' : 'Новый проект'}</h2></div><button type="button" className="icon-button" onClick={() => setShowForm(false)}><X size={18}/></button></div>
      <label>Название проекта<input required maxLength="100" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Например, NOVA — Visual identity"/></label>
      <div className="form-two-col"><label>Категория<input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="VISUAL IDENTITY"/><small className="field-hint">VISUAL IDENTITY · VIDEO EDITING · GRAPHIC DESIGN · DIGITAL DESIGN · MOTION DESIGN</small></label><label>Год<input required maxLength="4" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} placeholder="2026"/></label></div>
      <label>Описание<textarea required rows="4" maxLength="1200" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Расскажи о задаче и идее проекта…"/></label>
      <label>Теги <small>(через запятую)</small><input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="Branding, Typography, Motion"/></label>
      <label className="upload-drop"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={onFileChange}/>{previewUrl ? <img src={previewUrl} alt="Предпросмотр обложки"/> : <><ImagePlus size={22}/><strong>Загрузить обложку</strong><small>JPG, PNG или WEBP · до 8 МБ</small></>}</label>
      {file && <button className="remove-preview" type="button" onClick={() => { setFile(null); setPreview(''); }}>Убрать выбранную обложку</button>}
      <div className="video-upload-area">
        <span className="video-upload-title">Видео-анимация проекта</span>
        {(videoPreview || (editing?.videoUrl && !removeVideo)) ? <div className="video-preview-box"><video src={videoPreview || editing.videoUrl} controls playsInline preload="metadata"/><button className="remove-preview" type="button" onClick={() => { setVideoFile(null); setVideoPreview(''); setRemoveVideo(Boolean(editing?.videoUrl)); }}>Удалить / заменить видео</button></div> : <label className="video-upload-drop"><input type="file" accept="video/mp4,video/webm,.mp4,.webm" onChange={onVideoChange}/><Video size={22}/><strong>Загрузить видео MP4 или WEBM</strong><small>До 120 МБ · видео появится на странице проекта</small></label>}
      </div>
      <label className="featured-check"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })}/> Показывать выше остальных проектов</label>
      {error && <div className="form-error">{error}</div>}
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Отмена</button><button className="primary-button" disabled={busy}>{busy ? 'СОХРАНЕНИЕ…' : 'СОХРАНИТЬ'} <Save size={16}/></button></div>
    </form></div>}
  </main>;
}
