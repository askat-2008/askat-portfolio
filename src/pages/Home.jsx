import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform
} from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  Asterisk,
  MoveUpRight,
  Play,
  X
} from 'lucide-react';
import { api } from '../api.js';
import ProjectCard from '../components/ProjectCard.jsx';
import Footer from '../components/Footer.jsx';
import '../askat-cinematic.css';

const DEFAULT_SETTINGS = {
  about: {
    role: 'GRAPHIC DESIGNER · VIDEO EDITOR · MOTION DESIGNER',
    headline: 'Создаю визуальные истории, в которых дизайн встречается с движением.',
    description: 'Мне интересны графический дизайн, видеомонтаж, анимация и визуальные эксперименты. В каждом проекте я ищу выразительную форму, точную композицию и собственный характер.',
    location: ''
  },
  contacts: {
    email: '', phone: '', telegram: '', instagram: '', behance: '', website: '', address: '',
    note: 'Открыт к интересным проектам и сотрудничеству.'
  },
  tools: ['Adobe After Effects', 'Adobe Photoshop', 'Adobe Illustrator', 'Figma', 'Canva']
};

const DIRECTIONS = [
  { id: 'identity', number: '01', title: 'Визуальная айдентика', en: 'VISUAL IDENTITY', aliases: ['ВИЗУАЛЬНАЯ АЙДЕНТИКА', 'VISUAL IDENTITY', 'BRAND IDENTITY', 'BRANDING', 'IDENTITY', 'LOGO DESIGN', 'ЛОГОТИП'] },
  { id: 'video', number: '02', title: 'Видеомонтаж', en: 'VIDEO EDITING', aliases: ['ВИДЕОМОНТАЖ', 'VIDEO EDITING', 'VIDEO EDITOR', 'VIDEO MONTAGE', 'MONTAGE', 'ВИДЕО МОНТАЖ'] },
  { id: 'graphic', number: '03', title: 'Графический дизайн', en: 'GRAPHIC DESIGN', aliases: ['ГРАФИЧЕСКИЙ ДИЗАЙН', 'GRAPHIC DESIGN', 'CAMPAIGN', 'PACKAGING', 'POSTER', 'TYPOGRAPHY', 'PRINT DESIGN', 'БАННЕР', 'ПОСТЕР'] },
  { id: 'digital', number: '04', title: 'Digital & UI дизайн', en: 'DIGITAL / UI', aliases: ['DIGITAL DESIGN', 'DIGITAL UI ДИЗАЙН', 'UI DESIGN', 'UI UX', 'UX UI', 'WEB DESIGN', 'DIGITAL', 'ВЕБ ДИЗАЙН'] },
  { id: 'motion', number: '05', title: 'Motion & Art direction', en: 'MOTION / ART DIRECTION', aliases: ['MOTION & ART DIRECTION', 'MOTION DESIGN', 'MOTION GRAPHICS', 'ART DIRECTION', 'MOTION', 'МОУШН ДИЗАЙН'] }
];

function normalizeCategory(value) {
  return String(value || '')
    .normalize('NFKC')
    .replace(/ё/gi, 'е')
    .trim()
    .toUpperCase()
    .replace(/[^A-ZА-Я0-9]+/g, ' ')
    .trim();
}

function projectMatchesDirection(project, direction) {
  const values = [project.category, ...(Array.isArray(project.tags) ? project.tags : [])]
    .map(normalizeCategory)
    .filter(Boolean);
  return direction.aliases.some((alias) => {
    const target = normalizeCategory(alias);
    return values.some((value) => value === target || value.includes(target));
  });
}

function mergeSettings(value) {
  return {
    about: { ...DEFAULT_SETTINGS.about, ...(value?.about || {}) },
    contacts: { ...DEFAULT_SETTINGS.contacts, ...(value?.contacts || {}) },
    tools: Array.isArray(value?.tools) ? value.tools : DEFAULT_SETTINGS.tools
  };
}

function toolMark(name) {
  const value = String(name || '').toLowerCase();
  if (value.includes('after effects')) return 'Ae';
  if (value.includes('photoshop')) return 'Ps';
  if (value.includes('illustrator')) return 'Ai';
  if (value.includes('premiere')) return 'Pr';
  if (value.includes('figma')) return 'Fi';
  if (value.includes('canva')) return 'Ca';
  if (value.includes('blender')) return '3D';
  return value.slice(0, 2).toUpperCase() || '•';
}

export default function Home() {
  const [projects, setProjects] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [selectedDirectionId, setSelectedDirectionId] = useState(null);
  const [workFilter, setWorkFilter] = useState('all');
  const cursorRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 28, restDelta: 0.001 });
  const sphereY = useTransform(scrollYProgress, [0, 0.5], [0, 190]);
  const sphereRotate = useTransform(scrollYProgress, [0, 0.6], [-12, 42]);
  const ghostY = useTransform(scrollYProgress, [0, 0.5], [0, -100]);

  useEffect(() => {
    let active = true;
    Promise.all([api('/projects'), api('/settings')])
      .then(([projectData, settingsData]) => {
        if (!active) return;
        setProjects(projectData.projects || []);
        setSettings(mergeSettings(settingsData.settings));
      })
      .catch(() => {
        if (active) setProjects([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const finePointer = window.matchMedia?.('(pointer: fine)').matches;
    const node = cursorRef.current;
    if (!finePointer || !node) return undefined;
    const move = (event) => {
      node.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    };
    const show = () => node.classList.add('is-visible');
    const hide = () => node.classList.remove('is-visible');
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', show);
    window.addEventListener('pointerup', hide);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', show);
      window.removeEventListener('pointerup', hide);
    };
  }, []);

  const selectedDirection = DIRECTIONS.find((item) => item.id === selectedDirectionId) || null;
  const directionProjects = useMemo(
    () => selectedDirection ? projects.filter((project) => projectMatchesDirection(project, selectedDirection)) : [],
    [projects, selectedDirection]
  );
  const visibleProjects = useMemo(() => {
    if (workFilter === 'video') return projects.filter((project) => Boolean(project.videoUrl));
    if (workFilter === 'image') return projects.filter((project) => Boolean(project.coverImage));
    return projects;
  }, [projects, workFilter]);

  function toggleDirection(id) {
    setSelectedDirectionId((current) => current === id ? null : id);
  }

  return (
    <main className="askat-page" id="top">
      <motion.div className="askat-progress" style={{ scaleX: progress }} aria-hidden="true" />
      <div className="askat-cursor" ref={cursorRef} aria-hidden="true" />

      <section className="askat-hero" aria-labelledby="hero-title">
        <div className="askat-hero-grid" aria-hidden="true" />
        <div className="askat-hero-grain" aria-hidden="true" />
        <motion.div className="askat-hero-ghost" style={{ y: ghostY }} aria-hidden="true">A.</motion.div>
        <motion.div className="askat-orb-scene" style={{ y: sphereY, rotate: sphereRotate }} aria-hidden="true">
          <div className="askat-orb-halo" />
          <div className="askat-orb" />
          <div className="askat-orb-ring askat-orb-ring-one" />
          <div className="askat-orb-ring askat-orb-ring-two" />
          <div className="askat-orb-cross" />
        </motion.div>

        <div className="askat-hero-inner">
          <motion.div className="askat-kicker" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="askat-kicker-dot" /> INDEPENDENT CREATIVE PRACTICE <span className="askat-kicker-year">— 2026</span>
          </motion.div>
          <div className="askat-hero-title-wrap">
            <motion.h1 id="hero-title" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.13, delayChildren: 0.12 } } }}>
              <span className="askat-title-line"><motion.span variants={{ hidden: { y: '115%' }, show: { y: 0, transition: { duration: 0.95, ease: [0.2, 0.75, 0.2, 1] } } }}>DESIGN</motion.span></span>
              <span className="askat-title-line askat-title-outline"><motion.span variants={{ hidden: { y: '115%' }, show: { y: 0, transition: { duration: 1.05, ease: [0.2, 0.75, 0.2, 1] } } }}>IN MOTION<span className="askat-title-star">✳</span></motion.span></span>
            </motion.h1>
          </div>
          <motion.div className="askat-hero-bottom" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.9 }}>
            <div className="askat-hero-role">
              <span className="askat-micro-label">HELLO, I'M</span>
              <strong>ASKAT<span>.</span></strong>
              <p>{settings.about.role || DEFAULT_SETTINGS.about.role}</p>
            </div>
            <div className="askat-hero-cta-wrap">
              <p>Создаю визуальные истории на стыке графики, видео и движения.</p>
              <a className="askat-cta" href="#work"><span>СМОТРЕТЬ РАБОТЫ</span><i><ArrowUpRight size={18}/></i></a>
            </div>
          </motion.div>
        </div>

        <div className="askat-hero-index"><span>01</span> / 05</div>
        <a href="#work" className="askat-scroll-cue"><span className="askat-scroll-line"/><span>SCROLL TO EXPLORE</span><ArrowDown size={13}/></a>
        <div className="askat-orb-caption"><span>FIG. 01</span> FORM / LIGHT / MOTION</div>
      </section>

      <div className="askat-marquee" aria-label="Graphic design, video editing, motion design">
        <div className="askat-marquee-track"><span>GRAPHIC DESIGN</span><i>✳</i><span>VIDEO EDITING</span><i>✳</i><span>MOTION DESIGN</span><i>✳</i><span>GRAPHIC DESIGN</span><i>✳</i><span>VIDEO EDITING</span><i>✳</i><span>MOTION DESIGN</span><i>✳</i></div>
      </div>

      <section className="askat-section askat-work" id="work">
        <div className="askat-section-head">
          <motion.div initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="askat-overline">01 / SELECTED WORK</span>
            <h2>ИЗБРАННЫЕ<br/><em>ПРОЕКТЫ.</em></h2>
          </motion.div>
          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.12 }}>
            Каждая работа — отдельная история. Графика, визуальные системы, монтаж и движение.
          </motion.p>
        </div>
        <div className="askat-work-toolbar">
          <span>{String(visibleProjects.length).padStart(2, '0')} PROJECTS</span>
          <div className="askat-filter-tabs" role="group" aria-label="Фильтр проектов">
            <button className={workFilter === 'all' ? 'active' : ''} onClick={() => setWorkFilter('all')}>ВСЕ</button>
            <button className={workFilter === 'image' ? 'active' : ''} onClick={() => setWorkFilter('image')}>ИЗОБРАЖЕНИЯ</button>
            <button className={workFilter === 'video' ? 'active' : ''} onClick={() => setWorkFilter('video')}>ВИДЕО</button>
          </div>
        </div>
        {loading ? (
          <div className="askat-empty-state"><span className="askat-loader-dot"/> ЗАГРУЖАЕМ РАБОТЫ</div>
        ) : visibleProjects.length ? (
          <div className="askat-project-grid">
            {visibleProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index}/>)}
          </div>
        ) : (
          <div className="askat-empty-state"><strong>Здесь скоро появятся работы.</strong><p>Добавь проекты через панель управления — они автоматически появятся в портфолио.</p></div>
        )}
        <div className="askat-section-foot"><span>SELECTED PROJECTS / {new Date().getFullYear()}</span><span>SCROLL TO DISCOVER <ArrowDown size={13}/></span></div>
      </section>

      <section className="askat-statement" id="about">
        <div className="askat-statement-mark"><Asterisk size={64} strokeWidth={1}/><span>02 / ABOUT</span></div>
        <div className="askat-statement-copy">
          <span className="askat-overline">A LITTLE ABOUT MY PROCESS</span>
          <h2>{settings.about.headline || DEFAULT_SETTINGS.about.headline}</h2>
          <div className="askat-statement-bottom">
            <p>{settings.about.description || DEFAULT_SETTINGS.about.description}</p>
            {settings.about.location && <span className="askat-location">⌖ {settings.about.location}</span>}
          </div>
        </div>
        <div className="askat-statement-watermark" aria-hidden="true">A</div>
      </section>

      <section className="askat-section askat-directions" id="directions">
        <div className="askat-section-head">
          <div><span className="askat-overline">03 / EXPERTISE</span><h2>ЧТО Я<br/><em>СОЗДАЮ.</em></h2></div>
          <p>Выбери направление, чтобы посмотреть проекты. Внутри могут быть изображения, видео и полноценные презентации.</p>
        </div>
        <div className="askat-direction-list">
          {DIRECTIONS.map((item, index) => {
            const count = projects.filter((project) => projectMatchesDirection(project, item)).length;
            const active = selectedDirectionId === item.id;
            return (
              <motion.button
                type="button"
                className={`askat-direction-row${active ? ' active' : ''}`}
                key={item.id}
                onClick={() => toggleDirection(item.id)}
                aria-expanded={active}
                aria-controls="askat-direction-projects"
                initial={{ opacity: 0, x: -25 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ delay: index * 0.06, duration: 0.55 }}
              >
                <span className="askat-direction-number">{item.number}</span>
                <span className="askat-direction-name"><strong>{item.title}</strong><small>{item.en}</small></span>
                <span className="askat-direction-count">{String(count).padStart(2, '0')}</span>
                <span className="askat-direction-arrow"><MoveUpRight size={20}/></span>
              </motion.button>
            );
          })}
        </div>
        <AnimatePresence mode="wait">
          {selectedDirection && (
            <motion.div id="askat-direction-projects" className="askat-direction-results" key={selectedDirection.id} initial={{ opacity: 0, y: 24, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, y: -14, height: 0 }} transition={{ duration: 0.38 }}>
              <div className="askat-results-head">
                <div><span className="askat-overline">{selectedDirection.en} / {String(directionProjects.length).padStart(2, '0')} WORKS</span><h3>{selectedDirection.title}</h3></div>
                <button type="button" onClick={() => setSelectedDirectionId(null)} aria-label="Закрыть направление"><X size={19}/></button>
              </div>
              {directionProjects.length ? (
                <div className="askat-project-grid askat-filtered-grid">{directionProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index}/>)}</div>
              ) : (
                <div className="askat-empty-state"><strong>В этом направлении пока нет работ.</strong><p>Добавь проект в админ-панели. Укажи категорию «{selectedDirection.en}» — и работа появится здесь.</p></div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section className="askat-tools" id="tools">
        <div className="askat-section askat-tools-inner">
          <div className="askat-section-head">
            <div><span className="askat-overline">04 / MY TOOLKIT</span><h2>ИНСТРУМЕНТЫ<br/><em>МОЕГО ПРОЦЕССА.</em></h2></div>
            <p>Программы, с помощью которых идеи превращаются в графику, интерфейсы и движение.</p>
          </div>
          <div className="askat-tools-grid">
            {settings.tools.map((tool, index) => (
              <motion.div className="askat-tool" key={`${tool}-${index}`} initial={{ opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.055 }}>
                <span className="askat-tool-mark">{toolMark(tool)}</span>
                <span className="askat-tool-index">0{index + 1}</span>
                <strong>{tool}</strong>
                <ArrowUpRight size={16}/>
              </motion.div>
            ))}
          </div>
          <p className="askat-tools-note">SOFTWARE IS A TOOL. IDEAS COME FIRST.</p>
        </div>
      </section>

      <Footer contacts={settings.contacts}/>
    </main>
  );
}
