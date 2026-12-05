import { ArrowUpRight, AtSign, Instagram, Link as LinkIcon, Mail, MapPin, Phone } from 'lucide-react';

function profileHref(value, platform) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  const handle = raw.replace(/^@/, '').replace(/^\//, '');
  const bases = {
    telegram: `https://t.me/${handle}`,
    instagram: `https://www.instagram.com/${handle}/`,
    behance: `https://www.behance.net/${handle}`
  };
  return bases[platform] || '';
}

export default function Footer({ contacts = {} }) {
  const website = String(contacts.website || '').trim();
  const websiteHref = /^https?:\/\//i.test(website) ? website : (website ? `https://${website}` : '');
  const socialLinks = [
    { key: 'telegram', label: 'Telegram', value: contacts.telegram, icon: AtSign },
    { key: 'instagram', label: 'Instagram', value: contacts.instagram, icon: Instagram },
    { key: 'behance', label: 'Behance', value: contacts.behance, icon: ArrowUpRight }
  ].filter((item) => item.value);

  return (
    <footer className="askat-footer" id="contact">
      <div className="askat-footer-top">
        <div className="askat-footer-intro">
          <span className="askat-overline">05 / LET'S WORK TOGETHER</span>
          <h2>ЕСТЬ ИДЕЯ?<br/><em>ДАВАЙ СОЗДАДИМ.</em></h2>
          <p>{contacts.note || 'Открыт к интересным проектам и сотрудничеству.'}</p>
        </div>
        {contacts.email && <a className="askat-footer-email" href={`mailto:${contacts.email}`}>{contacts.email}<ArrowUpRight size={21}/></a>}
      </div>
      <div className="askat-contact-grid">
        {contacts.email && <a href={`mailto:${contacts.email}`}><Mail size={17}/><span><small>EMAIL</small>{contacts.email}</span><ArrowUpRight size={15}/></a>}
        {contacts.phone && <a href={`tel:${String(contacts.phone).replace(/[^\d+]/g, '')}`}><Phone size={17}/><span><small>PHONE</small>{contacts.phone}</span><ArrowUpRight size={15}/></a>}
        {website && <a href={websiteHref} target="_blank" rel="noreferrer"><LinkIcon size={17}/><span><small>WEBSITE</small>{website}</span><ArrowUpRight size={15}/></a>}
        {contacts.address && <div className="askat-contact-static"><MapPin size={17}/><span><small>LOCATION</small>{contacts.address}</span></div>}
        {socialLinks.map((item) => {
          const Icon = item.icon;
          return <a key={item.key} href={profileHref(item.value, item.key)} target="_blank" rel="noreferrer"><Icon size={17}/><span><small>{item.label.toUpperCase()}</small>{item.value}</span><ArrowUpRight size={15}/></a>;
        })}
      </div>
      <div className="askat-footer-bottom">
        <a href="#top" className="askat-footer-brand">ASKAT<span>.</span></a>
        <span>© {new Date().getFullYear()} / PERSONAL CREATIVE PORTFOLIO</span>
        <span>DESIGN IN MOTION <i>✳</i></span>
        <a href="#top" className="askat-back-top">BACK TO TOP ↑</a>
      </div>
    </footer>
  );
}
