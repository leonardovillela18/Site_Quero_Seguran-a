import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, Menu, X } from 'lucide-react';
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

const nav = [['Início','#inicio'],['Portal do Produtor','#portal'],['Parceiros','#parceiros'],['Nossa história','#sobre'],['Soluções','#solucoes'],['Clientes','#clientes'],['Eventos','#eventos'],['Estrutura','#estrutura'],['Contato','#contato']];
const sectionLinks = new Map([
  ...nav.map(([, href]) => [href.slice(1), href] as const),
  ['projeto', '#inicio'], ['protecao', '#solucoes'], ['linha-do-tempo', '#sobre'], ['noticias', '#eventos'],
]);
const siteImage = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;
function Logo({ anniversary = false }: { anniversary?: boolean }) {
  return (
    <a className="logo" href="#inicio" aria-label={anniversary ? 'Quero Segurança, 27 anos, início' : 'Quero Segurança, início'}>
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
        <span className="nav-location" aria-hidden="true">{nav.find(([, href]) => active === href)?.[0]}</span>
        <button type="button" className="menu-toggle" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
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
    const items = document.querySelectorAll<HTMLElement>('main [data-reveal], .story-layout, .story-statement, .project-stage, .service-card, .timeline-detail, .client-logos, .agro-guide, .facility-grid figure');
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
function App() {
  useScrollReveal();
  return <>
    <Header/>
    <main>
      <ProjectLaunch/>
      <ProducerPortal/>
      <PartnerProgram/>
      <Project/>
      <section className="container section story-section" id="sobre">
        <div className="story-layout">
          <div className="story-copy">
            <img className="story-logo" src={siteImage('logo.png')} alt="Quero Segurança" loading="lazy"/>
            <SectionTitle>Nossa história</SectionTitle>
            <h3>27 anos protegendo histórias e construindo confiança.</h3>
            <p>Desde 2000, a Quero Segurança constrói uma trajetória marcada pelo empreendedorismo, dedicação e compromisso com seus clientes. Ao longo desses anos, evoluímos, ampliamos nossa estrutura e levamos soluções inteligentes de segurança para diferentes regiões do Brasil.</p>
            <p>Hoje, vivemos uma nova fase, unindo a experiência de quem construiu essa história à visão de uma nova geração, representada por Barão e seu filho Guilherme. Seguimos com o mesmo propósito de proteger pessoas, patrimônios e negócios, buscando antecipar riscos e oferecer soluções em segurança.</p>
          </div>
          <img className="story-photo" src={siteImage('nossa-historia.jpg')} alt="Barão e Guilherme em uma fazenda de café" loading="lazy"/>
        </div>
        <p className="story-statement"><strong>27 anos de história.</strong> Uma nova geração, o mesmo compromisso com a segurança.</p>
      </section>
      <ProtectionCarousel/>
      <section className="container section" id="solucoes">
        <SectionTitle>Nossas soluções</SectionTitle>
        <h3>Proteções que antecipam e ajudam a evitar invasões.</h3>
        <p>Usamos inteligência artificial para identificar situações suspeitas nas entradas, nos galpões, nos terreirões e na sede da propriedade. Desenvolvemos soluções para empresas, indústrias, propriedades rurais e armazéns.</p>
        <div className="service-grid">
          {services.map(service => (
            <a className="service-card" href="#contato" key={service.title}>
              <Photo {...service.image} alt="" loading="lazy" />
              <div><h3>{service.title}</h3><span className="circle"><ArrowRight size={19}/></span></div>
              <p>{service.description}</p>
            </a>
          ))}
        </div>
      </section>
      <CompanyNumbers/>
      <Timeline/>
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
    <footer><div className="container footer-grid"><div><Logo/><p>27 anos de história. Uma nova geração, o mesmo compromisso com a segurança.</p></div><div><h4>Navegação</h4>{nav.map(([n,u])=><a key={u} href={u}>{n}</a>)}</div><div><h4>Soluções</h4>{services.map(s=><a key={s.title} href="#solucoes">{s.title}</a>)}</div><div><h4>Contato</h4><a href={company.whatsapp}>{company.phone}</a><a href={'mailto:'+company.email}>{company.email}</a><a className="footer-contact" href={budgetWhatsapp}>Pedir orçamento no WhatsApp</a></div></div><div className="container copyright">© 2026 Quero Segurança (Barão). Todos os direitos reservados.</div></footer><SiteInteractions/></>}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
