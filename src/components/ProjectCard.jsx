import { motion } from 'framer-motion';
import { ArrowUpRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';

const gradients = ['askat-art-one', 'askat-art-two', 'askat-art-three', 'askat-art-four'];

export default function ProjectCard({ project, index = 0 }) {
  const tags = Array.isArray(project.tags) ? project.tags : [];
  return (
    <motion.article
      className={`askat-project-card${index === 0 ? ' askat-project-featured' : ''}`}
      initial={{ opacity: 0, y: 42 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.72, delay: (index % 2) * 0.09, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <Link to={`/project/${project.slug}`} className="askat-project-media" aria-label={`Открыть проект ${project.title}`}>
        {project.coverImage ? (
          <img src={project.coverImage} alt={project.title} loading="lazy" />
        ) : project.videoUrl ? (
          <video src={project.videoUrl} muted loop autoPlay playsInline preload="metadata" aria-label={`Видео-превью ${project.title}`}/>
        ) : (
          <div className={`askat-project-art ${gradients[index % gradients.length]}`}>
            <span className="askat-art-index">WORK / {String(index + 1).padStart(2, '0')}</span>
            <span className="askat-art-word">{String(project.title || 'PROJECT').split(/[ —/]/)[0]}</span>
            <i className="askat-art-orbit"/>
          </div>
        )}
        <span className="askat-project-media-shade"/>
        {project.videoUrl && <span className="askat-video-label"><Play size={10} fill="currentColor"/> MOTION PIECE</span>}
        <span className="askat-project-open"><ArrowUpRight size={22}/></span>
        <span className="askat-project-visit">ОТКРЫТЬ ПРОЕКТ</span>
      </Link>
      <div className="askat-project-meta"><span>{project.category || 'SELECTED WORK'}</span><span>{project.year || ''}</span></div>
      <Link to={`/project/${project.slug}`} className="askat-project-title">{project.title}<ArrowUpRight size={18}/></Link>
      {project.description && <p className="askat-project-description">{project.description}</p>}
      {tags.length > 0 && <div className="askat-project-tags">{tags.slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}</div>}
    </motion.article>
  );
}
