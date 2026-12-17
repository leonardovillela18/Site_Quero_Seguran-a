import cameraRoom from '../img/servicos/cameras_intligentes.jpg';
import { PartnerLogos } from './ClientLogos';
import { useEffect, useRef, useState } from 'react';
import { CalendarDays, MapPin, Tractor, UsersRound, Warehouse } from 'lucide-react';
import { company, segments } from './data';
import { SectionWave } from './SectionWave';
import { Photo } from './Photo';
import altaCafeLogo from '../img/eventos/alta-cafe.png';
import coffeeShowLogo from '../img/eventos/coffee-show.png';
import expoCafeLogo from '../img/eventos/expo-cafe.jpeg';
import farmersShowLogo from "../img/eventos/farmers-show.jpeg";
import fetecLogo from '../img/eventos/Fetec.jpeg';
import simCafeLogo from '../img/eventos/sim-cafe.jpeg';
import companyFrontPhoto from '../img/frente_emp.jpeg';

import year2017 from '../img/tempo/2017.png';
import year2020 from '../img/tempo/2020.png';
import year2023 from '../img/tempo/2023.png';
import year2024 from '../img/tempo/2024.png';
import year2026 from '../img/tempo/2026.png';
import year2027 from '../img/tempo/2027.png';
import pillar1 from '../img/3_pilares/pilar_1.png';
import pillar2 from '../img/3_pilares/pilar_2.png';
import pillar3 from '../img/3_pilares/pilar_3.png';

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1800&q=85`;
const facilityPhoto = (name: string) => `${import.meta.env.BASE_URL}images/${name}.jpg`;
const farmPhoto = photo('1500382017468-9049fed747ef');
const coffeePhoto = photo('1447933601403-0c6688de566e');
const truckPhoto = photo('1601584115197-04ecc0da31d7');
const monitoringPhoto = facilityPhoto('central-monitoramento-empresa');
const projectPhoto = facilityPhoto('projeto-campo-armazem');
const milestones = [
  {
    year: '2000',
    title: 'A fundação',
    image: facilityPhoto('nossa-historia'),
    caption: 'Barão e Guilherme em uma fazenda de café',
    events: ['Inauguração da Quero Segurança.'],
    history: [
      'Desde 2000, a Quero Segurança constrói uma trajetória marcada pelo empreendedorismo, dedicação e compromisso com seus clientes. Ao longo desses anos, evoluímos, ampliamos nossa estrutura e levamos soluções inteligentes de segurança para diferentes regiões do Brasil.',
      'Hoje, vivemos uma nova fase, unindo a experiência de quem construiu essa história à visão de uma nova geração, representada por Barão e seu filho Guilherme. Seguimos com o mesmo propósito de proteger pessoas, patrimônios e negócios, buscando antecipar riscos e oferecer soluções em segurança.',
    ],
  },
  { year: '2008', title: 'Expansão para Guaíra', image: facilityPhoto('showroom'), caption: 'Imagem ilustrativa de uma unidade comercial', events: ['Abertura da filial em Guaíra.'] },
  { year: '2017', title: 'Uma nova sede', image: year2017, caption: 'Uma nova sede', events: ['Mudança da empresa para Ituverava, com foco no crescimento regional.'] },
  { year: '2020', title: 'Proteção inteligente', image: year2020, caption: 'Proteção inteligente', events: ['Início dos serviços com proteção inteligente.'] },
  { year: '2023', title: 'Expansão para Franca', image: year2023, caption: 'Expansão para Franca', events: ['Abertura da filial em Franca para ampliar a atuação em 12 estados.', 'Início da participação como expositora em feiras do café e na ANDAV.'] },
  { year: '2024', title: 'Presença em Ribeirão Preto', image: year2024, caption: 'Presença em Ribeirão Preto', events: ['Mudança dos diretores para Ribeirão Preto.'] },
  { year: '2026', title: 'Novas instalações', image: year2026, caption: 'Novas instalações', events: ['Inauguração do showroom, sala de reuniões e espaços para demonstração do gerador de neblina e do cabo sensor microfônico.', 'Central com 15 monitores profissionais, cinco baias de trabalho, porta blindada e controle de acesso por reconhecimento facial.', 'Filiação e patrocínio à AMSC.'] },
  { year: '2027', title: 'Do campo ao armazém', image: year2027, caption: 'Do campo ao armazém', events: ['Lançamento do Projeto Seguro do Campo ao Armazém, previsto para 4 de janeiro.', 'Participação prevista em seis feiras, com monitoramento dos eventos.'] },
];

const projectStages = [
  { title: 'Propriedades rurais', image: segments[0].image, fallback: facilityPhoto('carrossel-fazenda'), icon: Tractor, text: 'Proteção de acessos, sedes, galpões e áreas de produção.' },
  { title: 'Estradas', image: truckPhoto, fallback: facilityPhoto('carrossel-transporte'), icon: MapPin, text: 'Monitoramento dos acessos e das estradas que fazem parte do trajeto.' },
  { title: 'Transporte e armazéns', image: segments[3].image, fallback: facilityPhoto('projeto-campo-armazem'), icon: Warehouse, text: 'Rastreamento da carga até o armazém e proteção dos pontos de armazenamento.' },
];

const facilities = [
  { title: 'Fachada da Quero Segurança', image: companyFrontPhoto, alt: '' },
  {
    title: 'Central de monitoramento',
    image: monitoringPhoto,
    alt: 'Equipe na central com painel de câmeras e estações de trabalho',
    description: '15 monitores, cinco baias, porta blindada e reconhecimento facial.',
  },
  { title: 'Nosso showroom', image: cameraRoom, alt: 'Showroom com painéis de câmeras, alarmes e controle de acesso' },
];
const events = [
  { month: 'Março', number: '03', items: [
    { name: 'Coffee Show', image: coffeeShowLogo, days: '2 a 4', width: 955, height: 956 },
    { name: 'SimCafé', image: simCafeLogo, days: '9 a 11', width: 1024, height: 1024 },
  ] },
  { month: 'Abril', number: '04', items: [{ name: 'FETEC Agro', image: fetecLogo, days: '7 a 9', width: 1024, height: 1024 }] },
  { month: 'Setembro', number: '09', items: [
    { name: 'Alta Café', image: altaCafeLogo, days: '14 a 16', width: 1024, height: 533 },
    { name: 'Farmers’ Show', image: farmersShowLogo, days: '16 a 18', width: 1024, height: 1024 },
  ] },
  { month: 'Outubro', number: '10', items: [{ name: 'ExpoCafé Ibiraci', image: expoCafeLogo, days: '19 a 21', width: 1024, height: 1024 }] },
];

const news = [
  { source: 'Conab', date: '02/12/2026', title: 'Plantio da soja alcança 80,4% da área nos estados acompanhados', text: 'O levantamento para a safra 2026/27 aponta que a semeadura chegou a 98% no Rio Grande do Sul.', url: 'https://www.gov.br/conab/pt-br/atuacao/informacoes-agropecuarias/safras/progresso-de-safra/acompanhamento-das-lavouras-23-11-a-29-11-26/desempenho-de-mercado#page=1', image: farmPhoto, fallback: facilityPhoto('soja-cotacao') },
  { source: 'Conab', date: '02/12/2026', title: 'Café robusta recua em Londres com avanço da colheita no Vietnã', text: 'O boletim aponta comportamentos diferentes para robusta e arábica no mercado brasileiro em dezembro.', url: 'https://www.gov.br/conab/pt-br/atuacao/informacoes-agropecuarias/safras/progresso-de-safra/acompanhamento-das-lavouras-23-11-a-29-11-26/desempenho-de-mercado#page=1', image: coffeePhoto, fallback: facilityPhoto('cafe-cotacao') },
  { source: 'Banco do Brasil', date: '30/11/2026', title: 'Mercado de milho acompanha o câmbio e as vendas dos Estados Unidos', text: 'O BBCast Agro analisa os fatores externos e como um real mais fraco pode influenciar as exportações brasileiras.', url: 'https://www.youtube.com/watch?v=m-8I2kZbAX4&t=77s', image: truckPhoto, fallback: facilityPhoto('milho-cotacao') },
];

const pillars = [pillar1, pillar2, pillar3, null];

export function ProtectionCarousel() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <section className="section" aria-labelledby="protecao">
      <SectionWave />
      <div className="pillar-band">
        <h2 className="container pillar-title" id="protecao">Os <span>4 pilares</span> da proteção do campo ao armazém</h2>
        <div className="container pillars">
          {pillars.map((image, i) => (
            <button key={image ?? "partners"} type="button" aria-pressed={active === i}
              onClick={() => setActive(active === i ? null : i)}>
              {image ? <img src={image} alt="" loading="lazy" /> : <PartnerLogos />}
              <span>{image ? projectStages[i].title : 'Parceiros'}</span>
            </button>
          ))}
        </div>
      </div>
      <SectionWave reverse />
    </section>
  );
}

const companyNumbers = [
  { value: 27, label: 'anos de história', icon: CalendarDays },
  { value: 12, label: 'estados atendidos', icon: MapPin },
  { value: 1500, suffix: '+', label: 'clientes', icon: UsersRound },
];
const numberFormat = new Intl.NumberFormat('pt-BR');

export function CompanyNumbers() {
  const panel = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    const target = panel.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!target || reducedMotion.matches || !('IntersectionObserver' in window)) return;

    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .25) return;
      observer.disconnect();
      if (reducedMotion.matches) return;

      const start = performance.now();
      function count(now: number) {
        const elapsed = reducedMotion.matches ? 1 : Math.min((now - start) / 1600, 1);
        setProgress(1 - (1 - elapsed) ** 2);
        if (elapsed < 1) frame = window.requestAnimationFrame(count);
      }
      setProgress(0);
      frame = window.requestAnimationFrame(count);
    }, { threshold: .25 });

    observer.observe(target);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="container section" data-visible={progress === null ? undefined : ''}>
      <h2 className="section-title">Nossos números</h2>
      <div className="number-panel" ref={panel}>
        {companyNumbers.map(({ value, suffix = '', label, icon: Icon }) => (
          <div key={label}>
            <Icon aria-hidden="true" />
            <strong>
              <span aria-hidden="true">{numberFormat.format(Math.floor(value * (progress ?? 1)))}{(progress ?? 1) === 1 ? suffix : ''}</span>
              <span className="number-static">{numberFormat.format(value)}{suffix}</span>
            </strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Timeline() {
  const [selected, setSelected] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const entry = milestones[preview ?? selected];

  return (
    <section className="container section story-section" id="sobre" aria-labelledby="sobre-titulo">
      <h2 className="section-title" id="sobre-titulo">Nossa história</h2>
      <p className="section-description">Explore os marcos da Quero Segurança de 2000 a 2027.</p>
      <div className="timeline-track" id="linha-do-tempo" role="group" aria-label="Linha do tempo da Quero Segurança" onMouseLeave={() => setPreview(null)}>
        {milestones.map(({ year, title }, index) => (
          <button key={year} type="button" aria-pressed={index === selected} aria-controls="timeline-detail"
            className={entry.year === year ? 'active' : ''} onMouseEnter={() => setPreview(index)} onClick={() => { setPreview(null); setSelected(index); }}>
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
            {entry.history && (
              <div className="timeline-history">
                <h4>27 anos protegendo histórias e construindo confiança.</h4>
                {entry.history.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              </div>
            )}
          </div>
          <figure>
            <Photo className={entry.history ? 'timeline-foundation-photo' : undefined} src={entry.image} alt="" loading="lazy" />
            {entry.caption !== entry.title && <figcaption>{entry.caption}</figcaption>}
          </figure>
        </div>
      </div>
      <p className="story-statement"><strong>27 anos de história.</strong> Uma nova geração, o mesmo compromisso com a segurança.</p>
    </section>
  );
}

export function ProjectLaunch() {
  return (
    <section id="inicio" className="project-hero">
      <div className="project-hero-stage">
        <div className="container project-hero-layout">
          <div className="project-hero-copy">
            <p><time dateTime="2027-01-04">4 de janeiro de 2027</time><br />Entra em operação o maior sistema de proteção eletrônica.</p>
            <h1>Projeto Seguro <strong>do Campo ao Armazém</strong></h1>
            <blockquote>“O ‘Projeto Seguro do Campo ao Armazém’ tem como objetivo principal proteger produtores rurais e parceiros comerciais contra prejuízos causados por furtos e roubos, garantindo a segurança financeira desde a colheita até o destino final.”</blockquote>
          </div>
        </div>
        <div className="project-hero-photo">
          <img src={projectPhoto} alt="Lavoura de café e estrada que leva ao armazém" width="1536" height="1024" fetchPriority="high" />
        </div>
      </div>
      <SectionWave reverse />
    </section>
  );
}

export function PartnerProgram() {
  return (
    <section className="partner-band" id="parceiros" aria-labelledby="parceiros-titulo">
      <SectionWave />
      <div className="container partner-layout" data-reveal>
        <figure className="partner-photos">
          <img src={facilityPhoto('parceiro-indicador')} alt="Técnico instalando uma câmera de segurança em um galpão rural" width="1536" height="1024" loading="lazy" />
          <img src={facilityPhoto('parceiro-indicador-detalhe')} alt="Detalhe da montagem de uma câmera de segurança" width="1254" height="1254" loading="lazy" />
        </figure>
        <div>
          <h2 className="section-title" id="parceiros-titulo">Seja nosso Parceiro Indicador</h2>
          <p>Ganhe mensalidades recorrentes com suas indicações.</p>
          <a className="button" href={`${company.whatsapp}?text=${encodeURIComponent('Olá! Quero saber como ser Parceiro Indicador do Projeto Seguro Do Campo ao Armazém.')}`} target="_blank" rel="noreferrer">Quero ser Parceiro Indicador</a>
        </div>
      </div>
      <SectionWave reverse />
    </section>
  );
}

export function Project() {
  return (
      <section id="projeto" className="project-band">
        <SectionWave />
        <div className="container section">
          <h2 className="section-title">Proteção em todas as etapas do agronegócio</h2>
          <p>Uma iniciativa da Quero Segurança que reúne tecnologia, inteligência artificial, monitoramento e parcerias para fortalecer a prevenção de furtos e roubos no agronegócio.</p>
          <div className="proposal-grid">
            {projectStages.map(({ title, image, fallback, icon: Icon, text }) => (
              <article className="project-stage" key={title}>
                <Photo src={image} fallback={fallback} alt="" loading="lazy" />
                <div><Icon aria-hidden="true" /><h3>{title}</h3><p>{text}</p></div>
              </article>
            ))}
          </div>
        </div>
        <SectionWave reverse />
      </section>
  );
}

export function Facilities() {
  return (
    <section className="facility-band" id="estrutura" aria-labelledby="estrutura-titulo">
      <SectionWave />
      <div className="container facility-gallery">
        <h2 className="section-title" id="estrutura-titulo">Conheça nossa estrutura</h2>
        <div className="facility-grid">
          {facilities.map(({ title, image, alt, description }) => (
            <figure key={title}>
              <div className="facility-frame"><img src={image} alt={alt} loading="lazy" /></div>
              <figcaption>
                <h3>{title}</h3>
                {description && <p>{description}</p>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <SectionWave reverse />
    </section>
  );
}

function FairCalendar() {
  const [selectedMonth, setSelectedMonth] = useState(0);
  const { month, items } = events[selectedMonth];

  return (
    <section className="section" id="eventos" aria-labelledby="eventos-titulo">
      <div className="container">
        <h2 className="section-title" id="eventos-titulo">Eventos e Feiras</h2>
        <div className="fair-calendar" data-reveal>
          <div className="fair-months" role="group" aria-label="Meses com eventos em 2027">
            {events.map(({ month: label, number }, index) => (
              <button
                key={number}
                type="button"
                className="button"
                aria-pressed={selectedMonth === index}
                aria-controls="eventos-mes"
                onClick={() => setSelectedMonth(index)}
              >
                {label}
              </button>
            ))}
          </div>
          <div id="eventos-mes" aria-live="polite" aria-atomic="true">
            <ul className="fair-list" role="list" aria-label={`Eventos de ${month} de 2027`}>
              {items.map(({ name, image, days, width, height }) => (
                <li key={name}>
                  <img className={image === altaCafeLogo ? 'fair-alta-cafe' : undefined}
                    src={image} alt={name} width={width} height={height} loading="lazy" />
                  <strong>{days} de {month.toLowerCase()}</strong>
                </li>
              ))}
            </ul>
          </div>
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
        <div className="agro-guides">
          <article className="agro-guide">
            <img src={facilityPhoto('carrossel-fazenda')} alt="" loading="lazy"/>
            <div>
              <h3>Dicas sobre proteção para fazendas</h3>
              <p>Identifique os pontos que precisam de atenção, como entradas, galpões, terreirões e a sede. Combine controle de acesso, iluminação e alertas para acompanhar a movimentação durante e fora do expediente.</p>
            </div>
          </article>
          <article className="agro-guide">
            <img src={facilityPhoto('carrossel-transporte')} alt="" loading="lazy"/>
            <div>
              <h3>Rastreamento e monitoramento de cargas de café</h3>
              <p>Acompanhe a rota da fazenda ao armazém, registre as paradas e confirme a chegada da carga. O rastreamento satelital ajuda a identificar desvios e avisar a equipe responsável.</p>
            </div>
          </article>
        </div>
        <div className="proposal-grid">
          {news.map(item => (
            <a className="service-card agro-story" key={item.title} href={item.url} target="_blank" rel="noreferrer">
              <Photo src={item.image} fallback={item.fallback} alt="" loading="lazy" />
              <div><small>{item.source} · {item.date}</small><h3>{item.title}</h3></div>
              <p>{item.text}</p>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
