import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, Tractor, UsersRound, Warehouse } from 'lucide-react';
import { segments } from './data';

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1800&q=85`;
const facilityPhoto = (name: string) => `${import.meta.env.BASE_URL}images/${name}.jpg`;
const chain = [
  {
    title: 'A fazenda', image: photo('1500382017468-9049fed747ef'),
    description: 'A proteção começa na propriedade. O projeto considera entradas, lavouras, sedes, galpões e terreirões para acompanhar a movimentação e proteger os pontos mais importantes de cada fazenda.',
  },
  {
    title: 'O café', image: photo('1447933601403-0c6688de566e'),
    description: 'Da secagem à armazenagem, cada etapa exige atenção. Monitoramento e controle de acesso ajudam a cuidar dos lotes e a identificar situações suspeitas durante a rotina da produção.',
  },
  {
    title: 'O transporte', image: photo('1601584115197-04ecc0da31d7'),
    description: 'O rastreamento acompanha a carga da propriedade ao armazém. O monitoramento de rotas, paradas e chegadas ajuda as equipes a manter visibilidade durante o trajeto.',
  },
];

const milestones = [
  { year: '2000', title: 'A fundação', image: facilityPhoto('nossa-historia'), caption: 'Quero Segurança', events: ['Inauguração da Quero Segurança.'] },
  { year: '2008', title: 'Expansão para Guaíra', image: facilityPhoto('showroom'), caption: 'Imagem ilustrativa de uma unidade comercial', events: ['Abertura da filial em Guaíra.'] },
  { year: '2017', title: 'Uma nova sede', image: photo('1486406146926-c627a92ad1ab'), caption: 'Imagem ilustrativa de sede empresarial', events: ['Mudança da empresa para Ituverava, com foco no crescimento regional.'] },
  { year: '2020', title: 'Proteção inteligente', image: photo('1557597774-9d273605dfa9'), caption: 'Imagem ilustrativa de segurança eletrônica', events: ['Início dos serviços com proteção inteligente.'] },
  { year: '2023', title: 'Expansão para Franca', image: photo('1540575467063-178a50c2df87'), caption: 'Imagem ilustrativa de evento', events: ['Abertura da filial em Franca e ampliação da atuação regional.', 'Início da participação como expositora em feiras do café e na ANDAV.'] },
  { year: '2024', title: 'Presença em Ribeirão Preto', image: facilityPhoto('reunioes'), caption: 'Imagem ilustrativa de espaço corporativo', events: ['Mudança dos diretores para Ribeirão Preto.'] },
  { year: '2026', title: 'Novas instalações', image: facilityPhoto('monitoramento'), caption: 'Imagem ilustrativa de central de monitoramento', events: ['Inauguração do showroom, sala de reuniões e espaços para demonstração do gerador de neblina e do cabo sensor microfônico.', 'Central com 15 monitores, cinco baias de trabalho, porta blindada e controle de acesso por reconhecimento facial.', 'Filiação e patrocínio à AMSC.'] },
  { year: '2027', title: 'Do campo ao armazém', image: chain[2].image, caption: 'Imagem ilustrativa de transporte de cargas', events: ['Previsão de lançamento do Projeto Seguro do Campo ao Armazém.', 'Participação prevista em seis feiras, com monitoramento dos eventos.'] },
];

const projectStages = [
  { title: 'Propriedades rurais', image: segments[0].image, icon: Tractor, text: 'Proteção de acessos, sedes, galpões e áreas de produção.' },
  { title: 'Estradas', image: chain[2].image, icon: MapPin, text: 'Monitoramento dos acessos e das estradas que fazem parte do trajeto.' },
  { title: 'Transporte e armazéns', image: segments[3].image, icon: Warehouse, text: 'Rastreamento da carga até o armazém e proteção dos pontos de armazenamento.' },
];

const facilities = [
  { title: 'Fachada e showroom', image: facilityPhoto('showroom') },
  { title: 'Sala de reuniões', image: facilityPhoto('reunioes') },
  { title: 'Central de monitoramento', image: facilityPhoto('monitoramento') },
  { title: 'Espaço de demonstração', image: facilityPhoto('demonstracao') },
];
const fairImage = photo('1540575467063-178a50c2df87');
const events = [
  { month: 'Março', items: [
    { name: 'Coffee Show', image: chain[1].image },
    { name: 'Sim Café', image: photo('1501339847302-ac426a4a7cbb') },
  ] },
  { month: 'Abril', items: [{ name: 'FETEC', image: fairImage }] },
  { month: 'Setembro', items: [
    { name: 'Alta Café', image: facilityPhoto('nossa-historia') },
    { name: 'Farmers Show', image: facilityPhoto('soja-cotacao') },
  ] },
  { month: 'Outubro', items: [{ name: 'Expocafé', image: chain[0].image }] },
];

const news = [
  { source: 'Conab', date: '02/12/2026', title: 'Plantio da soja alcança 80,4% da área nos estados acompanhados', text: 'O levantamento para a safra 2026/27 aponta que a semeadura chegou a 98% no Rio Grande do Sul.', url: 'https://www.gov.br/conab/pt-br/atuacao/informacoes-agropecuarias/safras/progresso-de-safra/acompanhamento-das-lavouras-23-11-a-29-11-26/desempenho-de-mercado#page=1', image: chain[0].image },
  { source: 'Conab', date: '02/12/2026', title: 'Café robusta recua em Londres com avanço da colheita no Vietnã', text: 'O boletim aponta comportamentos diferentes para robusta e arábica no mercado brasileiro em dezembro.', url: 'https://www.gov.br/conab/pt-br/atuacao/informacoes-agropecuarias/safras/progresso-de-safra/acompanhamento-das-lavouras-23-11-a-29-11-26/desempenho-de-mercado#page=1', image: chain[1].image },
  { source: 'Banco do Brasil', date: '30/11/2026', title: 'Mercado de milho acompanha o câmbio e as vendas dos Estados Unidos', text: 'O BBCast Agro analisa os fatores externos e como um real mais fraco pode influenciar as exportações brasileiras.', url: 'https://www.youtube.com/watch?v=m-8I2kZbAX4&t=77s', image: chain[2].image },
];

export function ProtectionCarousel() {
  const [index, setIndex] = useState(0);
  const slide = chain[index];

  function move(direction: number) {
    setIndex(current => (current + direction + chain.length) % chain.length);
  }

  return (
    <section className="section" aria-labelledby="protecao">
      <div className="container"><h2 className="section-title" id="protecao">Proteção do Campo ao Armazém</h2></div>
      <div className="wide-slide protection-slide">
        <img key={slide.image} src={slide.image} alt="" loading="lazy" />
        <button type="button" className="slide-arrow previous" aria-label="Imagem anterior" onClick={() => move(-1)}><ChevronLeft /></button>
        <button type="button" className="slide-arrow next" aria-label="Próxima imagem" onClick={() => move(1)}><ChevronRight /></button>
        <div className="protection-caption" aria-live="polite" aria-atomic="true">
          <div className="container"><h3>{slide.title}</h3><p>{slide.description}</p></div>
        </div>
        <div className="slide-dots">
          {chain.map((item, position) => (
            <button key={item.title} type="button" aria-label={item.title} aria-pressed={position === index} onClick={() => setIndex(position)} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function CompanyNumbers() {
  return (
    <section className="container section">
      <h2 className="section-title">Nossos números</h2>
      <div className="number-panel">
        <div><CalendarDays aria-hidden="true" /><strong>27</strong><span>anos de história</span></div>
        <div><MapPin aria-hidden="true" /><strong>12</strong><span>estados atendidos</span></div>
        <div><UsersRound aria-hidden="true" /><strong>1.500+</strong><span>clientes</span></div>
      </div>
    </section>
  );
}

function Timeline() {
  const [selected, setSelected] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const entry = milestones[preview ?? selected];

  return (
    <section className="container section" id="linha-do-tempo">
      <h2 className="section-title">Nossa história — Linha do tempo</h2>
      <p className="section-description">Explore os marcos da Quero Segurança de 2000 a 2027.</p>
      <div className="timeline-track" onMouseLeave={() => setPreview(null)}>
        {milestones.map(({ year, title }, index) => (
          <button key={year} type="button" aria-pressed={index === selected} aria-controls="timeline-detail"
            className={entry.year === year ? 'active' : ''} onMouseEnter={() => setPreview(index)} onClick={() => setSelected(index)}>
            <span>{year}</span><small>{title}</small>
          </button>
        ))}
      </div>
      <div id="timeline-detail" className="timeline-detail" aria-live="polite" aria-atomic="true">
        <div key={entry.year} className="timeline-content">
          <div>
            <time dateTime={entry.year}>{entry.year}</time>
            <h3>{entry.title}</h3>
            <ul>{entry.events.map(event => <li key={event}>{event}</li>)}</ul>
          </div>
          <figure><img src={entry.image} alt="" loading="lazy" /><figcaption>{entry.caption}</figcaption></figure>
        </div>
      </div>
    </section>
  );
}

export function ProjectAndHistory() {
  return (
    <>
      <section id="projeto" className="project-band">
        <div className="container section">
          <h2 className="section-title">Projeto Seguro do Campo ao Armazém</h2>
          <h3>Protegendo o agronegócio em todas as etapas.</h3>
          <p>Uma iniciativa da Quero Segurança que reúne tecnologia, inteligência artificial, monitoramento e parcerias para fortalecer a prevenção de furtos e roubos no agronegócio.</p>
          <div className="proposal-grid">
            {projectStages.map(({ title, image, icon: Icon, text }) => (
              <article className="project-stage" key={title}>
                <img src={image} alt="" loading="lazy" />
                <div><Icon aria-hidden="true" /><h3>{title}</h3><p>{text}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <Timeline />
      <section className="container section" id="estrutura">
        <h2 className="section-title">Nossa estrutura</h2>
        <p>As instalações inauguradas em 2026 incluem showroom, sala de reuniões e espaços para demonstração do gerador de neblina e do cabo sensor microfônico. A central conta com 15 monitores, cinco baias, porta blindada e reconhecimento facial.</p>
        <div className="facility-grid">
          {facilities.map(({ title, image }) => (
            <figure key={title}><img src={image} alt="" loading="lazy" /><figcaption>{title}</figcaption></figure>
          ))}
        </div>
        <p className="facility-note">Imagens ilustrativas.</p>
      </section>
    </>
  );
}

function FairCalendar() {
  const [index, setIndex] = useState(0);
  const month = events[index];

  return (
    <section className="section" id="eventos">
      <div className="container">
        <h2 className="section-title">Eventos e feiras</h2>
        <h3 className="event-year">Agenda prevista para 2027</h3>
        <div className="month-controls" aria-label="Meses com eventos em 2027">
          {events.map(({ month: label }, position) => (
            <button key={label} type="button" className={position === index ? 'button' : 'button outline'} aria-pressed={position === index} onClick={() => setIndex(position)}>{label}</button>
          ))}
        </div>
        <div className="fair-events" aria-live="polite" aria-atomic="true">
          <ul className="proposal-grid fair-list" aria-label={`Eventos de ${month.month} de 2027`}>
            {month.items.map(({ name, image }) => (
              <li key={name} className="fair-card">
                <img src={image} alt="" loading="lazy" />
                <h4>{name}</h4>
              </li>
            ))}
          </ul>
          <small className="fair-note">Imagens ilustrativas.</small>
        </div>
      </div>
    </section>
  );
}

export function EventsAndNews() {
  return (
    <>
      <FairCalendar />
      <section className="container section agro-news" id="noticias">
        <h2 className="section-title">Notícias do Agro</h2>
        <div className="proposal-grid">
          {news.map(item => (
            <a className="service-card agro-story" key={item.title} href={item.url} target="_blank" rel="noreferrer">
              <img src={item.image} alt="" loading="lazy" />
              <div><small>{item.source} · {item.date}</small><h3>{item.title}</h3></div>
              <p>{item.text}</p>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
