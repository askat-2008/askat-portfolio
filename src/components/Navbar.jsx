import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import '../askat-cinematic.css';

const HOME_BASE = import.meta.env.BASE_URL || '/';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    const saved = window.localStorage.getItem('askat-theme');
    if (saved === 'light' || saved === 'dark') setTheme(saved);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.askatTheme = theme;
    window.localStorage.setItem('askat-theme', theme);
  }, [theme]);

  const close = () => setOpen(false);
  const toggleTheme = () => setTheme((value) => value === 'dark' ? 'light' : 'dark');
  const sectionHref = (id) => `${HOME_BASE}#${id}`;

  return (
    <header className="askat-nav">
      <Link to="/" className="askat-brand" onClick={close} aria-label="ASKAT — главная">
        <span className="askat-brand-symbol">A</span>
        <span>ASKAT<span className="askat-brand-dot">.</span></span>
      </Link>
      <button className="askat-mobile-toggle" aria-label={open ? 'Закрыть меню' : 'Открыть меню'} onClick={() => setOpen((value) => !value)}>
        {open ? <X size={20}/> : <Menu size={20}/>}
      </button>
      <nav className={`askat-nav-links${open ? ' is-open' : ''}`}>
        <a href={sectionHref('work')} onClick={close}><span>01</span> Работы</a>
        <a href={sectionHref('directions')} onClick={close}><span>02</span> Направления</a>
        <a href={sectionHref('about')} onClick={close}><span>03</span> Обо мне</a>
        <a href={sectionHref('tools')} onClick={close}><span>04</span> Инструменты</a>
        <a href={sectionHref('contact')} className="askat-nav-contact" onClick={close}>Связаться <ArrowUpRight size={15}/></a>
        <button type="button" className="askat-theme-toggle" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}>
          {theme === 'dark' ? <Sun size={16}/> : <Moon size={16}/>}
        </button>
      </nav>
    </header>
  );
}
