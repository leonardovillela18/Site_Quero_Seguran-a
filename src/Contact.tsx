import { useState } from 'react';
import { ArrowRight, Clock3, Mail, MapPin, Phone } from 'lucide-react';
import { budgetPhone, budgetWhatsapp, company } from './data';

const mapQuery = (address: string) => encodeURIComponent(address.replace(/^(Matriz|Filial): /, ''));

function InstagramIcon(){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>}
function WhatsAppIcon(){return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 3.5A11.9 11.9 0 0 0 12 0 12 12 0 0 0 1.6 18L0 24l6.1-1.6A12 12 0 0 0 12 24a12 12 0 0 0 8.5-20.5ZM12 22a10 10 0 0 1-5.1-1.4l-.4-.2-3.6.9 1-3.5-.3-.4A10 10 0 1 1 12 22Zm5.5-7.5c-.3-.1-1.8-.9-2.1-1-.3-.1-.5-.1-.7.2l-1 1.2c-.1.2-.3.2-.6.1a8.2 8.2 0 0 1-4-3.5c-.3-.5.3-.5.8-1.5.1-.2.1-.4 0-.6L9 7.2c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.1 3c.2.2 2 3.1 4.8 4.3 1.8.8 2.5.9 3.4.8 1-.2 1.8-.8 2-1.5.3-.7.3-1.4.2-1.5Z"/></svg>}

export function FloatingWhatsApp() {
  return (
    <a
      className="floating-whatsapp"
      href={budgetWhatsapp}
      aria-label={`Solicitar orçamento pelo WhatsApp ${budgetPhone}`}
      target="_blank"
      rel="noreferrer"
    >
      <WhatsAppIcon />
    </a>
  );
}

export function Contact(){
 const [copied,setCopied]=useState(false);
 return <section className="contact-wrap" id="contato"><div className="container">
  <div className="contact-heading"><h2>Onde estamos</h2><p>Perto de você, com experiência e compromisso.</p></div>
  <div className="contact-content">
   <div className="contact-info">
    <div className="contact-panel-heading"><h3>Canais de relacionamento</h3><p>Escolha o canal de sua preferência.</p></div>
    <a className="contact-card" href={budgetWhatsapp} target="_blank" rel="noreferrer"><span className="contact-icon"><WhatsAppIcon/></span><span><small>ORÇAMENTOS NO WHATSAPP</small><strong>{budgetPhone}</strong><em>Converse com nossa equipe</em></span><ArrowRight/></a>
    <a className="contact-card" href={company.instagram} target="_blank" rel="noreferrer"><span className="contact-icon"><InstagramIcon/></span><span><small>INSTAGRAM</small><strong>@queroseguranca</strong><em>Acompanhe nossas novidades</em></span><ArrowRight/></a>
    <div className="contact-card contact-pending">
      <span className="contact-icon">
        <svg role="img" aria-label="Facebook" viewBox="0 0 24 24" fill="currentColor">
          <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.89 3.77-3.89 1.1 0 2.24.19 2.24.19v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z"/>
        </svg>
      </span>
      <span></span><ArrowRight aria-hidden="true"/>
    </div>
    <div className="contact-card contact-pending">
      <span className="contact-icon">
        <svg role="img" aria-label="LinkedIn" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="5" cy="5" r="2"/>
          <path d="M3.3 9h3.4v12H3.3zm5.5 0H12v1.5C14 7 21 8 21 14v7h-3.5v-6.4c0-4-5.2-3.8-5.2 0V21H8.8z"/>
        </svg>
      </span>
      <span></span><ArrowRight aria-hidden="true"/>
    </div>
    <a className="contact-card" href="https://youtube.com/@queroseguranca?si=At5fnGmqyxvEsGSp" target="_blank" rel="noreferrer">
      <span className="contact-icon">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="2" y="5" width="20" height="14" rx="4"/>
          <path d="M10 8.5v7l6-3.5z" fill="currentColor" stroke="none"/>
        </svg>
      </span>
      <span><small>YOUTUBE</small><strong>@queroseguranca</strong><em>Assista aos nossos vídeos</em></span><ArrowRight aria-hidden="true"/>
    </a>
    <button className="contact-card" type="button" onClick={()=>navigator.clipboard.writeText(company.email).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),3000)}).catch(()=>window.prompt('Copie o e-mail:',company.email))}><span className="contact-icon"><Mail/></span><span><small>E-MAIL</small><strong>{company.email}</strong><em>{copied?'E-mail copiado!':'Clique para copiar o e-mail'}</em></span><ArrowRight/></button>
    <a className="contact-card" href={'tel:+55' + company.phone.replace(/\D/g, '')}><span className="contact-icon"><Phone/></span><span><small>TELEFONE</small><strong>{company.phone}</strong></span><ArrowRight/></a>
    <div className="contact-card contact-hours"><span className="contact-icon"><Clock3/></span><span><small>HORÁRIO DE ATENDIMENTO</small><strong>Das 8h às 18h</strong><em>Monitoramento 24h</em></span></div>
   </div>
   <div className="contact-location">
    <div className="map-frame"><iframe title="Mapa da matriz Quero Segurança em Ituverava" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://maps.google.com/maps?q=${mapQuery(company.addresses[0])}&z=15&output=embed`}/></div>
    <div className="contact-addresses"><h3><MapPin/> Matriz e filial</h3>{company.addresses.map(address=><a key={address} href={'https://www.google.com/maps/search/?api=1&query='+mapQuery(address)} target="_blank" rel="noreferrer">{address}<span>Ver no Google Maps ↗</span></a>)}</div>
    <div className="contact-action"><div><strong>Precisa de uma solução sob medida?</strong><p>Conte para nós o que você deseja proteger.</p></div><a className="button contact-diagnostic" href={budgetWhatsapp} data-diagnostic>Solicitar orçamento <ArrowRight size={17}/></a></div>
   </div>
  </div>
 </div></section>
}
