import sirenAudio from '../img/servicos/sirene.mp3?inline';
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, Menu, X, Siren, ShieldCheck } from 'lucide-react';
import { services, company, budgetWhatsapp } from './data';
import './style.css';
import { SocialAndReviews, SiteInteractions } from './Extras';
import { Contact, FloatingWhatsApp } from './Contact';
import { ClientLogos } from './ClientLogos';
import { CompanyNumbers, EventsAndNews, Facilities, PartnerProgram, Project, ProjectLaunch, ProtectionCarousel, Timeline } from './Proposal';
import { ProducerPortal } from './ProducerPortal';
import { SectionWave } from './SectionWave';
import { Photo } from './Photo';
import anniversaryImage from '../img/27-anos-dourado.png';

const nav = [
  ['Projeto Seguro', '#inicio'],
  ['Nossa história', '#sobre'],
  ['Serviços', '#protecao'],
  ['Eventos', '#eventos'],
  ['Notícias', '#noticias'],
  ['Contatos', '#contato'],
];
const sectionLinks = new Map([
  ...nav.map(([, href]) => [href.slice(1), href] as const),
  ['linha-do-tempo', '#sobre'], ['solucoes', '#protecao'],
]);
const siteImage = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;
function Logo({ anniversary = false }: { anniversary?: boolean }) {
  return (
    <a className="logo" href="#inicio" aria-label={anniversary ? 'Quero Segurança, 27 anos, início' : 'Quero Segurança, início'}>
      {!anniversary && (
        <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
          <filter id="footer-logo" colorInterpolationFilters="sRGB">
            {/* Fundo claro transparente, texto branco e escudo amarelo. */}
            <feColorMatrix values="0 0 0 0 1
                                  -1 1 0 0 1
                                  -1 0 1 0 1
                                   0 0 -1.05 1.05 0" />
          </filter>
        </svg>
      )}
      <img src={siteImage('logo.png')} alt="Barão Quero Segurança" />
      {anniversary && <img className="logo-anniversary" src={anniversaryImage} alt="27 anos" />}
    </a>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('#inicio');

  useEffect(() => {
    const header = document.querySelector('.header');
    const sections = Array.from(document.querySelectorAll('main [id]')).filter(element => sectionLinks.has(element.id));
    let frame = 0;

    function update() {
      frame = 0;
      const marker = (header?.getBoundingClientRect().bottom ?? 0) + Math.min(120, window.innerHeight * .15);
      let current = '#inicio';
      for (const section of sections) {
        if (section.getBoundingClientRect().top > marker) break;
        current = sectionLinks.get(section.id) ?? current;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = '#contato';
      setActive(current);
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const sizeObserver = new ResizeObserver(schedule);
    sizeObserver.observe(document.body);
    return () => {
      sizeObserver.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <header className="header">
      <div className="container header-inner">
        <Logo anniversary />
        <button type="button" className="menu-toggle" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>{open ? <X size={32} strokeWidth={2.75} /> : <Menu size={32} strokeWidth={2.75} />}</button>
        <nav id="main-nav" className={open ? 'nav open' : 'nav'} aria-label="Navegação principal">
          {nav.map(([label, href]) => (
            <a key={href} href={href} aria-current={active === href ? 'location' : undefined} onClick={() => setOpen(false)}>{label}</a>
          ))}
        </nav>
      </div>
    </header>
  );
}

function useScrollReveal() {
  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const items = document.querySelectorAll<HTMLElement>('main [data-reveal], .project-stage, .service-card, .timeline-detail, .client-logos, .agro-guide, .facility-grid figure');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute('data-visible', '');
        observer.unobserve(entry.target);
      }
    }, { threshold: .08 });
    for (const item of items) observer.observe(item);
    return () => observer.disconnect();
  }, []);
}
function SectionTitle({children}:{children:React.ReactNode}){return <h2 className="section-title">{children}</h2>}
function SirenButton() {
  const audio = React.useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  async function toggle() {
    const sound = audio.current;
    if (!sound) return;
    if (!sound.paused) {
      sound.pause();
      sound.currentTime = 0;
      return;
    }
    setFailed(false);
    try { await sound.play(); } catch { setFailed(true); }
  }
  return <>
    <audio ref={audio} src={sirenAudio} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    <button type="button" className="siren" onClick={toggle}><Siren size={19} aria-hidden="true"/>{playing ? 'Parar sirene' : 'Escute nossa sirene'}</button>
    {failed && <p role="alert">Não foi possível tocar a sirene.</p>}
  </>;
}

function App() {
  useScrollReveal();
  return <>
    <Header/>
    <main>
      <ProjectLaunch/>
      <ProducerPortal/>
      <PartnerProgram/>
      <Project/>
      <Timeline/>
      <ProtectionCarousel/>
      <section className="container section" id="solucoes">
        <SectionTitle>Nossas soluções</SectionTitle>
        <h3>Proteções que antecipam e ajudam a evitar invasões.</h3>
        <p>Usamos inteligência artificial para identificar situações suspeitas nas entradas, nos galpões, nos terreirões e na sede da propriedade. Desenvolvemos soluções para empresas, indústrias, propriedades rurais e armazéns.</p>
        <div className="service-grid">
          {services.map((service, index) => (
            <article className="service-card" key={service.title}>
              <Photo {...service.image} alt="" loading="lazy" />
              <div><h3><button type="button" className="service-open" data-service={index} aria-haspopup="dialog">{service.title}</button></h3><span className="circle"><ArrowRight size={19}/></span></div>
              <p>{service.description}</p>
              {service.siren && <SirenButton/>}
            </article>
          ))}
        </div>
      </section>
      <CompanyNumbers/>
      <SocialAndReviews/>
      <section className="container client-section" id="clientes">
        <SectionTitle>Empresas que confiam na Quero Segurança</SectionTitle>
        <p className="section-subtitle">Grandes parcerias constroem grandes histórias.</p>
        <ClientLogos/>
      </section>
      <EventsAndNews/>
      <Facilities/>
      <Contact/>
    </main>
    <FloatingWhatsApp />
    <SectionWave footer />
    <footer><div className="container footer-grid"><div><Logo/><p>27 anos de história.</p></div><div><h4>Navegação</h4>{nav.map(([n,u])=><a key={u} href={u}>{n}</a>)}</div><div><h4>Soluções</h4>{services.map(s=><a key={s.title} href="#solucoes" aria-label={s.title}>{s.footerTitle}</a>)}</div><div><h4>Contato</h4><a href={company.whatsapp}>{company.phone}</a><a href={'mailto:'+company.email}>{company.email}</a><a className="footer-contact" href={budgetWhatsapp}>Pedir orçamento no WhatsApp</a></div></div><div className="container copyright">© 2026 Quero Segurança (Barão). <span className="footer-rights">Todos os direitos reservados.</span>
      {window.location.protocol === 'https:' && <span className="secure-site"><ShieldCheck size={18}/>Site seguro · Conexão HTTPS</span>}
    </div></footer><SiteInteractions/></>}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
