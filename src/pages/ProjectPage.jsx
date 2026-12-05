import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Maximize2, Play } from 'lucide-react';
import { api } from '../api.js';
import Footer from '../components/Footer.jsx';
import '../askat-cinematic.css';

export default function ProjectPage() {
  const { slug } = useParams();
  const videoRef = useRef(null);
  const [project, setProject] = useState(null);
  const [error, setError] = useState('');
  const [contacts, setContacts] = useState({});

  useEffect(() => {
    let alive = true;
    api(`/projects/${encodeURIComponent(slug)}`).then((data) => { if (alive) setProject(data.project); }).catch((e) => { if (alive) setError(e.message); });
    api('/settings').then((data) => { if (alive) setContacts(data.settings?.contacts || {}); }).catch(() => { if (alive) setContacts({}); });
    return () => { alive = false; };
  }, [slug]);

  async function openFullscreen() {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (video.requestFullscreen) await video.requestFullscreen();
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    } catch {
      video.play().catch(() => {});
    }
  }

  if (error) return <main className="askat-detail-error"><p>{error}</p><Link to="/">← На главную</Link></main>;
  if (!project) return <main className="askat-detail-error">ЗАГРУЖАЕМ ПРОЕКТ…</main>;

  const tags = Array.isArray(project.tags) ? project.tags : [];
  return (
    <main className="askat-project-detail">
      <div className="askat-detail-top"><Link to="/" className="askat-back-link"><ArrowLeft size={16}/> ВСЕ ПРОЕКТЫ</Link><span>PROJECT / {String(project.id).padStart(2, '0')}</span></div>
      <motion.header className="askat-detail-heading" initial={{ opacity: 0, y: 34 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
        <span className="askat-overline">{project.category} {project.year ? `· ${project.year}` : ''}</span>
        <h1>{project.title}</h1>
        {project.description && <p>{project.description}</p>}
      </motion.header>
      {project.coverImage && <motion.div className="askat-detail-cover" initial={{ opacity: 0, scale: 0.985 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9 }}><img src={project.coverImage} alt={project.title}/></motion.div>}
      {project.videoUrl && (
        <section className="askat-detail-video">
          <div className="askat-detail-video-head"><span className="askat-overline"><Play size={12}/> MOTION / VIDEO</span><button type="button" onClick={openFullscreen}>FULL SCREEN <Maximize2 size={14}/></button></div>
          <video ref={videoRef} className="askat-detail-player" controls playsInline preload="metadata" poster={project.coverImage || undefined}>
            <source src={project.videoUrl} type={project.videoUrl.toLowerCase().endsWith('.webm') ? 'video/webm' : 'video/mp4'}/>
            Ваш браузер не поддерживает воспроизведение видео.
          </video>
        </section>
      )}
      <section className="askat-detail-info">
        <div><span className="askat-overline">ABOUT THIS PROJECT</span><p>{project.description || 'Описание проекта пока не добавлено.'}</p></div>
        <div className="askat-project-tags">{tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
      </section>
      <div className="askat-detail-next"><Link to="/">ВЕРНУТЬСЯ К ПОРТФОЛИО <ArrowUpRight size={17}/></Link></div>
      <Footer contacts={contacts}/>
    </main>
  );
}
