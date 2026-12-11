import { memo, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowLeftRight, ChartNoAxesColumnIncreasing, CloudSun, Droplets, ExternalLink, Landmark, Leaf, MapPin, Wheat, Wind } from 'lucide-react';
import cityData from './sp-municipios.json';
import anniversaryImage from '../img/27-anos-dourado.png';
import coffeeIcon from '../img/cotacao-cafe.png';
import soyIcon from '../img/cotacao-soja.png';
import cornIcon from '../img/cotacao-milho.png';
import dollarFlag from '../img/moeda-eua.png';
import euroFlag from '../img/moeda-ue.png';

const cities = cityData as [code: string, name: string, latitude: number, longitude: number, path: string][];
const cityById = new Map(cities.map(city => [city[0], city]));
const defaultCity = cities.find(city => city[1] === 'Ituverava') ?? cities[0];
const forecastUrl = 'https://api.open-meteo.com/v1/forecast';
const exchangeUrl = 'https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata';
const currencyFormat = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 4 });
const shortDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' });
const weekDay = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', timeZone: 'America/Sao_Paulo' });

type Forecast = {
  current: { time: string; temperature_2m: number; weather_code: number; wind_speed_10m: number };
  daily: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: (number | null)[] };
};
type Exchange = { cotacaoVenda: number; dataHoraCotacao: string };
type QuoteState = Partial<Record<'USD' | 'EUR', Exchange | null>>;

function weatherLabel(code: number) {
  if (code === 0) return 'Céu limpo';
  if (code <= 2) return 'Parcialmente nublado';
  if (code === 3) return 'Nublado';
  if (code <= 48) return 'Neblina';
  if (code <= 57) return 'Garoa';
  if (code <= 67 || (code >= 80 && code <= 82)) return 'Chuva';
  if (code >= 95) return 'Trovoadas';
  return 'Precipitação';
}

const CityShapes = memo(function CityShapes({ selected }: { selected: string }) {
  return cities.map(([code, name, , , path]) => (
    <path key={code} d={path} data-city={code} className={selected === code ? 'selected' : undefined}>
      <title>{name}</title>
    </path>
  ));
});

function WeatherPanel() {
  const [code, setCode] = useState(defaultCity[0]);
  const [weather, setWeather] = useState<Forecast>();
  const [failed, setFailed] = useState(false);
  const city = cityById.get(code) ?? defaultCity;
  const [, cityName, latitude, longitude] = city;

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      latitude: String(latitude), longitude: String(longitude),
      current: 'temperature_2m,weather_code,wind_speed_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
      timezone: 'America/Sao_Paulo', forecast_days: '4',
    });

    async function refresh() {
      try {
        const response = await fetch(`${forecastUrl}?${params}`, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]) });
        if (!response.ok) throw new Error('Falha ao consultar previsão');
        const data: Forecast = await response.json();
        if (controller.signal.aborted) return;
        setWeather(data);
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }

    void refresh();
    const timer = window.setInterval(refresh, 15 * 60 * 1000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [latitude, longitude]);

  function changeCity(next: string) {
    if (next === code || !cityById.has(next)) return;
    setFailed(false);
    setWeather(undefined);
    setCode(next);
  }

  return (
    <div className="weather-panel">
      <div className="weather-map">
        <h3><MapPin size={21} /> Tempo em São Paulo</h3>
        <label htmlFor="forecast-city">Escolha um município</label>
        <select value={code} id="forecast-city" onChange={event => changeCity(event.target.value)}>
          {cities.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
        <svg viewBox="0 0 680 430" role="img" aria-label="Mapa dos municípios paulistas. Use a lista de municípios para navegação por teclado."
          onClick={event => {
            const cityId = (event.target as Element).closest('[data-city]')?.getAttribute('data-city');
            if (cityId) changeCity(cityId);
          }}>
          <CityShapes selected={code} />
        </svg>
        <a className="source-link" href="https://servicodados.ibge.gov.br/api/docs/malhas?versao=3" target="_blank" rel="noreferrer">Mapa dos municípios · IBGE</a>
      </div>
      <div className="weather-results" aria-live="polite" aria-atomic="true">
        <h3>{cityName}, SP</h3>
        {weather ? (
          <>
            <div className="weather-now">
              <CloudSun size={45} aria-hidden="true" />
              <strong>{Math.round(weather.current.temperature_2m)} °C</strong>
              <span>{weatherLabel(weather.current.weather_code)}</span>
            </div>
            <p className="weather-wind"><Wind size={17} /> Vento de {Math.round(weather.current.wind_speed_10m)} km/h · {weather.current.time.slice(11)} (horário local)</p>
            <h4>Próximos três dias</h4>
            <div className="forecast-days">
              {weather.daily.time.slice(1, 4).map((date, index) => {
                const day = index + 1;
                const localDate = new Date(`${date}T12:00:00-03:00`);
                return (
                  <div key={date}>
                    <strong>{weekDay.format(localDate)} {shortDate.format(localDate)}</strong>
                    <span>{weatherLabel(weather.daily.weather_code[day])}</span>
                    <span>{Math.round(weather.daily.temperature_2m_min[day])}° / {Math.round(weather.daily.temperature_2m_max[day])}°</span>
                    {weather.daily.precipitation_probability_max[day] != null && <span><Droplets size={15} /> {weather.daily.precipitation_probability_max[day]}%</span>}
                  </div>
                );
              })}
            </div>
          </>
        ) : <p>{failed ? 'Previsão temporariamente indisponível.' : 'Consultando a previsão…'}</p>}
        {weather && failed && <p>Exibindo a última previsão recebida.</p>}
        <a className="source-link" href="https://open-meteo.com/" target="_blank" rel="noreferrer">Previsão · Open-Meteo</a>
      </div>
    </div>
  );
}

type PhysicalQuote = { name: string; price: string; date: string };
const physicalReference: PhysicalQuote[] = [
  { name: 'Café arábica (SP)', price: '1.626,26', date: '02/12/2026' },
  { name: 'Soja (PR)', price: '159,37', date: '02/12/2026' },
  { name: 'Milho (Campinas/SP)', price: '66,41', date: '09/12/2026' },
];
const cropIcons = [coffeeIcon, soyIcon, cornIcon];
const cornWidget = 'https://www.tradingview-widget.com/embed-widget/tickers/?locale=br#' + encodeURIComponent(JSON.stringify({
  symbols: [{ proName: 'BMFBOVESPA:CCM1!', title: 'Milho futuro (B3)' }],
  colorTheme: 'light', isTransparent: true, locale: 'br', showSymbolLogo: false, width: '100%', height: 90,
}));

function FarmQuotes() {
  const [physical, setPhysical] = useState(physicalReference);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const controller = new AbortController();

    async function refresh() {
      try {
        const response = await fetch('/api/cotacoes-agro', { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]) });
        if (!response.ok) return;
        const table = (await response.text()).match(/<table\b[\s\S]*?<\/table>/i)?.[0];
        if (!table) return;
        const document = new DOMParser().parseFromString(table, 'text/html');
        const rows = Array.from(document.querySelectorAll('table tbody tr'));
        const date = document.querySelector('table tfoot')?.textContent?.match(/\d{2}\/\d{2}\/\d{4}/)?.[0];
        if (!date || controller.signal.aborted) return;
        const labels = new Map([['Café', 'Café arábica (SP)'], ['Soja', 'Soja (PR)'], ['Milho', 'Milho (Campinas/SP)']]);
        const current = new Map<string, PhysicalQuote>();
        for (const row of rows) {
          const name = labels.get(row.children[0]?.textContent?.trim() ?? '');
          const price = row.children[2]?.textContent?.trim();
          if (name && price && /^\d+(?:\.\d{3})*,\d{2}$/.test(price)) current.set(name, { name, price, date });
        }
        const orderedDate = (value: string) => value.split('/').reverse().join('');
        setPhysical(previous => previous.map(quote => {
          const next = current.get(quote.name);
          return next && orderedDate(next.date) >= orderedDate(quote.date) ? next : quote;
        }));
      } catch {
        // Keep the published reference with its original date.
      }
    }

    void refresh();
    const timer = window.setInterval(refresh, 15 * 60 * 1000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, []);

  return (
    <>
      {physical.map(({ name, price, date }, index) => (
        <article className="market-quote" key={name}>
          <span className="crop-icon"><img src={cropIcons[index]} alt="" /></span>
          <div className="market-quote-copy">
            <h3>{name}</h3>
            <strong>R$ {price}</strong>
            <small>Saca de 60 kg · {date}</small>
          </div>
        </article>
      ))}
    </>
  );
}

const currencies = [
  { code: 'USD', name: 'Dólar dos EUA', flag: dollarFlag },
  { code: 'EUR', name: 'Euro', flag: euroFlag },
] as const;
const forexWidgets = currencies.map(({ code, name, flag }) => ({
  name,
  flag,
  source: `https://www.tradingview-widget.com/embed-widget/tickers/?locale=br#${encodeURIComponent(JSON.stringify({
    symbols: [{ proName: `FX_IDC:${code}BRL`, title: code === 'USD' ? 'Dólar / real' : 'Euro / real' }],
    colorTheme: 'light', isTransparent: true, locale: 'br', showSymbolLogo: false, width: '100%', height: 90,
  }))}`,
}));

function usDate(date: Date) {
  return new Intl.DateTimeFormat('en-US', { month: '2-digit', day: '2-digit', year: 'numeric', timeZone: 'America/Sao_Paulo' }).format(date).replace(/\//g, '-');
}

function CurrencyQuotes() {
  const [quotes, setQuotes] = useState<QuoteState>({});

  useEffect(() => {
    const controller = new AbortController();

    async function refresh() {
      const end = new Date();
      const start = new Date(end.getTime() - 10 * 86400000);
      await Promise.all(currencies.map(async ({ code }) => {
        let quote: Exchange | null = null;
        try {
          const params = new URLSearchParams({
            '@moeda': `'${code}'`, '@dataInicial': `'${usDate(start)}'`, '@dataFinalCotacao': `'${usDate(end)}'`,
            '$orderby': 'dataHoraCotacao desc', '$top': '1', '$format': 'json',
          });
          const query = params.toString().replace(/\+/g, '%20');
          const response = await fetch(`${exchangeUrl}/CotacaoMoedaPeriodo(moeda=@moeda,dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)?${query}`, {
            signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
          });
          if (response.ok) {
            const data: { value: Exchange[] } = await response.json();
            quote = data.value[0] ?? null;
          }
        } catch {
          // Keep the last successful quote with its original date.
        }
        if (!controller.signal.aborted) setQuotes(previous => ({ ...previous, [code]: quote ?? previous[code] ?? null }));
      }));
    }

    void refresh();
    const timer = window.setInterval(refresh, 15 * 60 * 1000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, []);

  return (
    <>
      {currencies.map(({ code, name, flag }) => {
        const quote = quotes[code];
        return (
          <article className="market-quote market-quote-ptax" key={code}>
            <img className="market-flag" src={flag} alt="" />
            <div className="market-quote-copy">
              <h3>{name} ({code})</h3>
              <strong>{quote ? currencyFormat.format(quote.cotacaoVenda) : quote === null ? 'Indisponível' : 'Consultando…'}</strong>
              {quote && <small>Venda · {shortDate.format(new Date(`${quote.dataHoraCotacao.slice(0, 10)}T12:00:00-03:00`))} às {quote.dataHoraCotacao.slice(11, 16)}</small>}
            </div>
          </article>
        );
      })}
    </>
  );
}

export function MarketOverview({ children }: { children: ReactNode }) {
  return (
    <section className="hero-portal" id="cotacoes">
      <header className="market-masthead">
        <div className="market-intro">
          <h1>Cotações do <span>mercado</span></h1>
          <p>Acompanhe o agro, o câmbio em tempo real e o mercado futuro.</p>
        </div>
        <div className="market-anniversary">
          <div className="market-landscape" aria-hidden="true" />
          <div className="market-anniversary-mark">
            <img src={anniversaryImage} alt="27 anos" fetchPriority="high" width="2172" height="724" />
            <Wheat aria-hidden="true" />
          </div>
        </div>
      </header>
      <section className="market-group market-agro" aria-labelledby="agro-market-title">
        <div className="market-heading">
          <Leaf className="market-heading-icon" aria-hidden="true" />
          <h2 id="agro-market-title">Cotações do agro</h2>
        </div>
        <div className="market-grid farm-quote-grid"><FarmQuotes /></div>
      </section>
      <div className="market-live">
        <section className="market-group" aria-labelledby="forex-title">
          <div className="market-heading">
            <ArrowLeftRight className="market-heading-icon" aria-hidden="true" />
            <h2 id="forex-title">Câmbio em tempo real</h2>
            <a href="https://br.tradingview.com/markets/currencies/" target="_blank" rel="noreferrer">TradingView <ExternalLink size={13} aria-hidden="true" /></a>
          </div>
          <div className="market-grid forex-grid">
            {forexWidgets.map(({ name, source, flag }) => (
              <div className="market-widget" key={name}>
                <img className="market-flag" src={flag} alt="" />
                <iframe src={source} title={`Cotação do ${name} frente ao real, TradingView`} />
              </div>
            ))}
          </div>
        </section>
        <section className="market-group" aria-labelledby="corn-title">
          <div className="market-heading">
            <ChartNoAxesColumnIncreasing className="market-heading-icon" aria-hidden="true" />
            <h2 id="corn-title">Milho futuro na B3</h2>
            <a href="https://br.tradingview.com/symbols/BMFBOVESPA-CCM1!/" target="_blank" rel="noreferrer" title="Dados da B3 com 15 minutos de atraso">Atraso de 15 min</a>
          </div>
          <div className="market-widget">
            <ChartNoAxesColumnIncreasing className="market-future-icon" aria-hidden="true" />
            <iframe src={cornWidget} title="Cotação do milho futuro na B3" />
          </div>
        </section>
      </div>
      <section className="market-group market-ptax" aria-labelledby="ptax-title">
        <div className="market-heading">
          <Landmark className="market-heading-icon" aria-hidden="true" />
          <div>
            <h2 id="ptax-title">Últimos boletins PTAX</h2>
            <a href="https://dadosabertos.bcb.gov.br/dataset/taxas-de-cambio-todos-os-boletins-diarios" target="_blank" rel="noreferrer">Banco Central</a>
          </div>
        </div>
        <div className="market-grid ptax-grid"><CurrencyQuotes /></div>
      </section>
      <footer className="market-footer">
        <div className="market-sources" aria-label="Fontes das cotações agrícolas">
          <a href="https://www.paginarural.com.br/indicadores" target="_blank" rel="noreferrer">Café e soja · CEPEA / Página Rural</a>
          <a href="https://www.noticiasagricolas.com.br/cotacoes/milho/indicador-cepea-esalq-milho" target="_blank" rel="noreferrer">Milho disponível · CEPEA / Notícias Agrícolas</a>
        </div>
        {children}
      </footer>
    </section>
  );
}

export function ProducerPortal() {
  return (
    <section className="container section" id="portal">
      <h2 className="section-title">Portal do Produtor Rural</h2>
      <p className="section-description">Consulte a temperatura e a previsão do tempo no seu município.</p>
      <WeatherPanel />
    </section>
  );
}
