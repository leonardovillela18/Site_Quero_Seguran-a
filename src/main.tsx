import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, Menu, X } from 'lucide-react';
import { services, company } from './data';
import './style.css';
import { SocialAndReviews, SiteInteractions } from './Extras';
import { Contact } from './Contact';
import { ClientLogos } from './ClientLogos';
import { CompanyNumbers, EventsAndNews, ProjectAndHistory, ProtectionCarousel } from './Proposal';
import { ProducerPortal } from './ProducerPortal';

const nav = [['Início','#inicio'],['Nossa história','#sobre'],['Portal Rural','#portal'],['Soluções','#solucoes'],['Clientes','#clientes'],['Contato','#contato']];
function Logo(){return <a className="logo" href="#inicio" aria-label="Quero Segurança, início"><img src="./images/logo.png" alt="Barão Quero Segurança"/></a>}
function Button({children,to='#contato',outline=false}:{children:React.ReactNode,to?:string,outline?:boolean}){return <a className={'button '+(outline?'outline':'')} href={to}>{children}</a>}
function Header(){const [open,setOpen]=useState(false);return <header className="header"><div className="container header-inner"><Logo/><button className="menu-toggle" aria-label={open?'Fechar menu':'Abrir menu'} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button><nav className={open?'nav open':'nav'} aria-label="Navegação principal">{nav.map(([label,url])=><a key={url} href={url} onClick={()=>setOpen(false)}>{label}</a>)}<a className="button" href="#contato" onClick={()=>setOpen(false)}>Solicitar diagnóstico</a></nav></div></header>}
function SectionTitle({children}:{children:React.ReactNode}){return <h2 className="section-title">{children}</h2>}
function App() {
  return <>
    <Header/>
    <main>
      <section className="hero" id="inicio">
        <div className="hero-copy">
          <div>
            <h1>Segurança <span>inteligente.</span><br/> Proteção que evolui com você.</h1>
            <p>Há 27 anos, construindo uma história de confiança, inovação e compromisso com a proteção de patrimônios e pessoas.</p>
            <div className="hero-actions">
              <Button to="#solucoes">Conheça nossas soluções <ArrowRight size={17}/></Button>
              <Button outline>Fale com um especialista</Button>
            </div>
          </div>
        </div>
        <div className="hero-image" role="img" aria-label="Imagem ilustrativa de segurança eletrônica"/>
      </section>
      <section className="container section story-section" id="sobre">
        <div className="story-layout">
          <div className="story-copy">
            <img className="story-logo" src="./images/logo.png" alt="Quero Segurança" loading="lazy"/>
            <SectionTitle>Nossa história</SectionTitle>
            <h3>27 anos protegendo histórias e construindo confiança.</h3>
            <p>Desde 2000, a Quero Segurança constrói uma trajetória marcada pelo empreendedorismo, dedicação e compromisso com seus clientes. Ao longo desses anos, evoluímos, ampliamos nossa estrutura e levamos soluções inteligentes de segurança para diferentes regiões do Brasil.</p>
            <p>Hoje, vivemos uma nova fase, unindo a experiência de quem construiu essa história à visão de uma nova geração, representada por Barão e seu filho Guilherme. Seguimos com o mesmo propósito de proteger pessoas, patrimônios e negócios, buscando antecipar riscos e oferecer soluções em segurança.</p>
          </div>
          <img className="story-photo" src="./images/nossa-historia.jpg" alt="Foto da trajetória da Quero Segurança apresentada na proposta institucional" loading="lazy"/>
        </div>
        <p className="story-statement"><strong>27 anos de história.</strong> Uma nova geração, o mesmo compromisso com a segurança.</p>
      </section>
      <ProducerPortal/>
      <ProtectionCarousel/>
      <section className="container section" id="solucoes">
        <SectionTitle>Nossas soluções</SectionTitle>
        <h3>Proteções que antecipam e ajudam a evitar invasões.</h3>
        <p>Utilizamos tecnologia e inteligência artificial para identificar situações suspeitas e prevenir ameaças antes que se transformem em prejuízos. Desenvolvemos soluções para empresas, indústrias, propriedades rurais, galpões, terreirões e armazéns.</p>
        <div className="service-grid">
          {services.map(service => (
            <a className="service-card" href="#contato" key={service.title}>
              <img src={service.image} alt="" loading="lazy"/>
              <div><h3>{service.title}</h3><span className="circle"><ArrowRight size={19}/></span></div>
              <p>{service.description}</p>
            </a>
          ))}
        </div>
      </section>
      <CompanyNumbers/>
      <ProjectAndHistory/>
      <SocialAndReviews/>
      <section className="container client-section" id="clientes">
        <SectionTitle>Empresas que confiam na Quero Segurança</SectionTitle>
        <p className="section-subtitle">Grandes parcerias constroem grandes histórias.</p>
        <ClientLogos/>
      </section>
      <EventsAndNews/>
      <Contact/>
    </main>
    <footer><div className="container footer-grid"><div><Logo/><p>27 anos de história. Uma nova geração, o mesmo compromisso com a segurança.</p></div><div><h4>Navegação</h4>{nav.map(([n,u])=><a key={u} href={u}>{n}</a>)}</div><div><h4>Soluções</h4>{services.map(s=><a key={s.title} href="#solucoes">{s.title}</a>)}</div><div><h4>Contato</h4><a href={company.whatsapp}>{company.phone}</a><a href={'mailto:'+company.email}>{company.email}</a><a className="footer-contact" href={company.whatsapp}>Falar no WhatsApp</a></div></div><div className="container copyright">© 2026 Quero Segurança (Barão). Todos os direitos reservados.</div></footer><SiteInteractions/></>}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
