import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { budgetWhatsapp, company, services } from './data';
import { Photo } from './Photo';
export { GoogleReviews as SocialAndReviews } from './GoogleReviews';

export function SiteInteractions() {
  const [modal, setModal] = useState<'diagnostic' | number | null>(null);
  const [photo, setPhoto] = useState(0);
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLAnchorElement | null>(null);
  const service = typeof modal === 'number' ? services[modal] : null;

  useEffect(() => {
    function click(event: MouseEvent) {
      const link = (event.target as Element).closest('a');
      if (!link) return;

      if (link.matches('#solucoes a.service-card')) {
        event.preventDefault();
        openerRef.current = link;
        const cards = Array.from(document.querySelectorAll('#solucoes a.service-card'));
        setPhoto(0);
        setModal(cards.indexOf(link));
        return;
      }

      if (link.hasAttribute('data-diagnostic') || link.textContent?.toLocaleLowerCase('pt-BR').includes('solicitar diagnóstico')) {
        event.preventDefault();
        openerRef.current = link;
        setModal('diagnostic');
        return;
      }

      if (link.getAttribute('href')?.startsWith('mailto:')) {
        event.preventDefault();
        navigator.clipboard.writeText(company.email).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 3000);
        }).catch(() => window.prompt('Copie o e-mail:', company.email));
      }
    }

    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, []);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (modal === null || !dialog) return;
    const { scrollX: left, scrollY: top } = window;
    const opener = openerRef.current;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>('.modal-close')?.focus({ preventScroll: true });
    root.style.overflow = 'hidden';
    if (window.scrollX !== left || window.scrollY !== top) window.scrollTo({ left, top, behavior: 'instant' });
    return () => {
      dialog.close();
      root.style.overflow = previousOverflow;
      opener?.focus({ preventScroll: true });
      if (window.scrollX !== left || window.scrollY !== top) window.scrollTo({ left, top, behavior: 'instant' });
    };
  }, [modal]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const message = `Olá! Meu nome é ${values.get('nome')} e represento ${values.get('empresa')}. Gostaria de solicitar um orçamento para ${values.get('solucao')}.`;
    window.open(`${budgetWhatsapp}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    setModal(null);
  }

  function movePhoto(direction: number) {
    if (!service) return;
    setPhoto(current => (current + direction + service.gallery.length) % service.gallery.length);
  }

  return (
    <>
      {copied && <div className="copy-toast" role="status">E-mail copiado!</div>}
      {modal !== null && (
        <dialog className="modal-card site-dialog" ref={dialogRef} aria-labelledby="modal-title"
          onCancel={() => setModal(null)} onClick={event => { if (event.target === event.currentTarget) setModal(null); }}>
          <div className="dialog-content">
            <button className="modal-close" type="button" aria-label="Fechar" autoFocus onClick={() => setModal(null)}><X /></button>
            {service ? (
              <>
                <span className="modal-eyebrow">NOSSAS SOLUÇÕES</span>
                <h2 id="modal-title">{service.title}</h2>
                <div className="solution-gallery">
                  <Photo key={photo} {...service.gallery[photo]} alt="Imagem ilustrativa da solução" />
                  <button type="button" className="slide-arrow previous" aria-label="Imagem anterior" onClick={() => movePhoto(-1)}><ChevronLeft /></button>
                  <button type="button" className="slide-arrow next" aria-label="Próxima imagem" onClick={() => movePhoto(1)}><ChevronRight /></button>
                </div>
                <p className="gallery-caption" aria-live="polite">Imagem ilustrativa {photo + 1} de {service.gallery.length}</p>
                <h3>Como funciona</h3>
                <p>{service.details}</p>
                <a className="button" href={`${budgetWhatsapp}?text=${encodeURIComponent(`Olá! Gostaria de solicitar um orçamento para esta solução: ${service.title}.`)}`} target="_blank" rel="noreferrer">Solicitar orçamento</a>
              </>
            ) : (
              <>
                <span className="modal-eyebrow">VAMOS CONVERSAR</span>
                <h2 id="modal-title">Solicite seu orçamento</h2>
                <p>Conte um pouco sobre você. Vamos preparar uma mensagem para nossa equipe no WhatsApp.</p>
                <form onSubmit={submit}>
                  <label>Nome completo<input name="nome" autoComplete="name" required /></label>
                  <label>Empresa ou propriedade<input name="empresa" required /></label>
                  <label>Solução de interesse<select name="solucao" defaultValue="" required>
                    <option value="" disabled>Selecione uma solução</option>
                    {services.map(item => <option key={item.title}>{item.title}</option>)}
                    <option>Outra / Não sei ainda</option>
                  </select></label>
                  <button className="button" type="submit">Solicitar orçamento</button>
                </form>
              </>
            )}
          </div>
        </dialog>
      )}
    </>
  );
}
