import { useEffect, useState } from 'react';
import { ExternalLink, Star } from 'lucide-react';

import googleLogo from './google.png';
import googleIcon from './google-g.png';
import reclameIcon from './ra.ico';

const googleReviews = 'https://www.google.com/maps?cid=8051583289156768178&hl=pt-BR';
const googleKey = import.meta.env.VITE_GOOGLE_MAPS_KEY;
const placeId = import.meta.env.VITE_GOOGLE_PLACE_ID;
const verifiedRating = { value: 5, date: '03/12/2026' };

const testimonials = [
  {
    name: 'Elisa Campos Ribeiro',
    rating: 5,
    paragraphs: ['Excelente experiência com a Quero Segurança! Empresa comprometida, com atendimento atencioso, profissionalismo e seriedade. Transmite confiança e demonstra dedicação em oferecer um serviço de qualidade. Recomendo a todos que procuram segurança, responsabilidade e excelência no atendimento. Parabéns pelo trabalho!'],
  },
  {
    name: 'Ana Santarosa',
    rating: 5,
    paragraphs: [
      'Tive uma experiência extremamente positiva com a empresa. Desde o primeiro contato, fui muito bem atendida, com uma equipe atenciosa, profissional e comprometida em oferecer o melhor serviço. A qualidade do atendimento e a agilidade na resolução das demandas realmente fazem a diferença.',
      'Além disso, a empresa transmite confiança e segurança em todos os detalhes, mostrando seriedade e responsabilidade no que faz.',
      'Sem dúvidas, considero a Quero Segurança a melhor empresa do ramo e recomendo para quem busca um serviço de qualidade e confiança.',
    ],
  },
  {
    name: 'Lucas M',
    rating: 5,
    paragraphs: ['Quando o assunto é segurança, contar com uma empresa séria e com qualidade faz toda a diferença. A Quero Segurança se destaca por sua equipe comprometida e excelência em cada serviço.'],
  },
];

type PlaceDetails = {
  rating?: number;
  userRatingCount?: number;
  googleMapsLinks?: { reviewsUri?: string };
  fetchFields(options: { fields: string[] }): Promise<unknown>;
};

type PlacesLibrary = { Place: new (options: { id: string }) => PlaceDetails };
type MapsWindow = Window & { google?: { maps: { importLibrary(name: 'places'): Promise<PlacesLibrary> } } };

let libraryRequest: Promise<PlacesLibrary> | undefined;

function RatingStars({ rating }: { rating: number }) {
  return (
    <span className="rating-stars" role="img" aria-label={`${rating.toLocaleString('pt-BR')} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map(star => <Star key={star} size={18} fill={star <= Math.round(rating) ? 'currentColor' : 'none'} aria-hidden="true" />)}
    </span>
  );
}

function loadPlaces() {
  libraryRequest ??= new Promise<void>((resolve, reject) => {
    const mapsWindow = window as MapsWindow;
    if (mapsWindow.google?.maps.importLibrary) {
      resolve();
      return;
    }

    const url = new URL('https://maps.googleapis.com/maps/api/js');
    url.search = new URLSearchParams({ key: googleKey, libraries: 'places', language: 'pt-BR' }).toString();
    const script = document.createElement('script');
    script.src = url.href;
    script.async = true;
    const timeout = window.setTimeout(() => reject(new Error('Tempo limite do Google Maps')), 12000);
    script.onload = () => { window.clearTimeout(timeout); resolve(); };
    script.onerror = () => { window.clearTimeout(timeout); reject(new Error('Google Maps indisponível')); };
    document.head.appendChild(script);
  }).then(() => (window as MapsWindow).google!.maps.importLibrary('places'));
  return libraryRequest;
}

export function GoogleReviews() {
  const [expanded, setExpanded] = useState<string[]>([]);
  const configured = Boolean(googleKey && placeId);
  const [place, setPlace] = useState<PlaceDetails>();

  useEffect(() => {
    if (!configured) return;
    let active = true;
    loadPlaces().then(async ({ Place }) => {
      const details = new Place({ id: placeId });
      await details.fetchFields({ fields: ['rating', 'userRatingCount', 'googleMapsLinks'] });
      if (active) setPlace(details);
    }).catch(() => { /* Keep the verified rating and public profile link. */ });
    return () => { active = false; };
  }, [configured]);

  const rating = place?.rating ?? verifiedRating.value;

  return (
    <section id="avaliacoes" className="reviews-section">
      <div className="reviews-google">
        <div className="container">
          <p className="reviews-label">Depoimentos</p>
          <h2>A experiência de quem<br />confia na Quero Segurança</h2>
          <div className="review-grid">
            <a className="review-summary" href={place?.googleMapsLinks?.reviewsUri || googleReviews} target="_blank" rel="noreferrer">
              <strong>{rating >= 4.5 && 'Excelente · '}{rating.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}</strong>
              <RatingStars rating={rating} />
              {place?.userRatingCount != null && <small>Com base em {place.userRatingCount.toLocaleString('pt-BR')} avaliações</small>}
              {place?.rating == null && <small>Consultado em {verifiedRating.date}</small>}
              <img src={googleLogo} alt="Google" width="100" />
              <span>Ver avaliações <ExternalLink size={13} /></span>
            </a>
            {testimonials.map(({ name, rating: stars, paragraphs }, index) => {
              const open = expanded.includes(name);
              return (
                <article className="review-card" key={name}>
                  <h3><span aria-hidden="true">{name[0]}</span>{name}<img src={googleIcon} alt="Google" width="20" /></h3>
                  <RatingStars rating={stars} />
                  <div id={'review-' + index} className={open ? '' : 'review-preview'}>
                    {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                  </div>
                  <button type="button" aria-expanded={open} aria-controls={'review-' + index}
                    onClick={() => setExpanded(current => open ? current.filter(item => item !== name) : [...current, name])}>
                    {open ? 'Mostrar menos' : 'Leia mais'}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </div>
      <aside className="container reputation-note">
        <img src={reclameIcon} alt="" width="32" height="32" />
        <div><strong>Transparência no Reclame Aqui</strong><p>Consulte a reputação da Quero Segurança e eventuais registros públicos.</p></div>
        <a href="https://www.reclameaqui.com.br/busca/?q=Quero%20Seguran%C3%A7a" target="_blank" rel="noreferrer">Consultar Reclame Aqui</a>
      </aside>
    </section>
  );
}
