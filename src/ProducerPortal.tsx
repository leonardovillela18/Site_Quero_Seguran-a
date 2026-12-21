import initialQuotes from './quotes.json';
import { memo, useCallback, useEffect, useState } from 'react';
import { CloudSun, Droplets, MapPin, Wind } from 'lucide-react';
import cityData from './sp-municipios.json';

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
type QuoteState = Record<'USD' | 'EUR', Exchange>;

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
    <div className="weather-panel" data-reveal>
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
            {weather.daily.precipitation_probability_max[0] != null && <p className="weather-wind"><Droplets size={17} aria-hidden="true" /> Chance de chuva hoje: {weather.daily.precipitation_probability_max[0]}%</p>}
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

function useRefresh(load: (signal: AbortSignal) => Promise<void>) {
  useEffect(() => {
    const controller = new AbortController();
    let busy = false;
    async function refresh() {
      if (busy || document.hidden) return;
      busy = true;
      try {
        await load(AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]));
      } finally {
        busy = false;
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('online', refresh);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('online', refresh);
    };
  }, [load]);
}

const farmUrl = 'https://raw.githubusercontent.com/leonardovillela18/Site_Quero_Seguran-a/quotes/quotes.json';
const reais = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const physicalReference = [
  { icon: 'coffee', name: 'Café arábica', market: 'Franca/SP · Tipo 6 duro', unit: 'saca de 60 kg', key: 'coffee', source: 'https://www.agrolink.com.br/cotacoes/sp/franca' },
  { icon: '🫛', name: 'Soja', market: 'Paraná', unit: 'saca de 60 kg', key: 'soja', source: 'https://www.cepea.org.br/br/indicador/soja.aspx' },
  { icon: '🌽', name: 'Milho', market: 'Campinas/SP', unit: 'saca de 60 kg', key: 'milho', source: 'https://www.cepea.org.br/br/indicador/milho.aspx' },
  { icon: '🐄', name: 'Boi gordo', market: 'Indicador CEPEA/ESALQ', unit: 'arroba de 15 kg', key: 'boi-gordo', source: 'https://www.cepea.org.br/br/indicador/boi-gordo.aspx' },
] as const;

const calendar = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'America/Sao_Paulo',
});

function usePortalDate() {
  const [today, setToday] = useState(() => calendar.format(new Date()));
  useEffect(() => {
    function update() {
      setToday(calendar.format(new Date()));
    }
    update();
    const timer = window.setInterval(update, 1000);
    document.addEventListener('visibilitychange', update);
    window.addEventListener('pageshow', update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('pageshow', update);
    };
  }, []);
  return today;
}

function FarmQuotes({ today }: { today: string }) {
  const [values, setValues] = useState(initialQuotes);
  const [failed, setFailed] = useState(false);
  useRefresh(useCallback(async signal => {
    try {
      const response = await fetch(farmUrl, { signal, cache: 'no-store' });
      if (!response.ok) throw new Error();
      const data = await response.json();
      const valid = physicalReference.filter(({ key }) => {
        const q = data?.[key];
        return Number.isFinite(q?.price) && q.price > 0 && /^\d{4}-\d{2}-\d{2}$/.test(q.date)
          && Number.isFinite(Date.parse(q.date)) && new Date(q.date).toISOString().startsWith(q.date);
      });
      if (signal.aborted) return;
      setFailed(valid.length !== physicalReference.length);
      setValues(previous => {
        const next = { ...previous };
        for (const { key } of valid) {
          if (data[key].date >= previous[key].date) next[key] = data[key];
        }
        return next;
      });
    } catch {
      setFailed(true);
    }
  }, []));
  const physical = physicalReference.map(item => ({
    ...item, price: reais.format(values[item.key].price),
    date: values[item.key].date.split('-').reverse().join('/'),
  }));
  return physical.map(({ icon, name, market, unit, price, date, source }) => (
    <article className="producer-quote" key={name}>
      <h3><span aria-hidden="true">{icon === 'coffee' ? (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#79462d">
          <ellipse cx="12" cy="12" rx="8" ry="11.5" transform="rotate(40 12 12)" />
          <path d="M19 3C17 12 7 11 5 21" fill="none" stroke="#efc59a" strokeWidth="1.8" />
        </svg>
      ) : icon}</span>{name}</h3>
      <span>{market}</span>
      <strong>R$ {price}</strong>
      <small>{unit} · <a href={source} target="_blank" rel="noreferrer" title={`Cotação de ${date}`} aria-label={`Hoje, ${today}. Fonte da cotação de ${name} de ${date}`}>{today}</a></small>
      {failed && <small>Último valor salvo</small>}
    </article>
  ));
}

const currencies = [
  { code: 'USD', name: 'Dólar' },
  { code: 'EUR', name: 'Euro' },
] as const;

function usDate(date: Date) {
  return new Intl.DateTimeFormat('en-US', { month: '2-digit', day: '2-digit', year: 'numeric', timeZone: 'America/Sao_Paulo' }).format(date).replace(/\//g, '-');
}

function CurrencyFlags({ code }: { code: keyof QuoteState }) {
  return (
    <svg width="44" height="24" viewBox="0 0 44 24" aria-hidden="true">
      {code === 'USD' ? (
        <g>
          <path fill="white" d="M0 1h26v16H0z" />
          <path stroke="#bf2643" strokeWidth="1.4" d="M0 2h26M0 4.8h26M0 7.6h26M0 10.4h26M0 13.2h26M0 16h26" />
          <path fill="#273867" d="M0 1h12v9H0z" />
          <path stroke="white" strokeDasharray="1 2" d="M1 3h11M1 5h11M1 7h11" />
        </g>
      ) : (
        <g>
          <path fill="#003399" d="M0 1h26v16H0z" />
          {Array.from({ length: 12 }, (_, i) => <circle key={i} transform={`rotate(${i * 30} 13 9)`} cx="13" cy="3.6" r=".85" fill="#fc0" />)}
        </g>
      )}
      <rect x="17" y="6" width="26" height="17" rx="2" fill="#009c3b" stroke="white" />
      <path fill="#ffdf00" d="M19 14.5 30 8l11 6.5L30 21z" />
      <circle cx="30" cy="14.5" r="4" fill="#002776" />
      <path stroke="white" fill="none" d="M26.2 13q4 0 7.5 3" />
    </svg>
  );
}

function CurrencyQuotes({ today }: { today: string }) {
  const [quotes, setQuotes] = useState<Partial<QuoteState>>({});
  const [failed, setFailed] = useState<Partial<Record<keyof QuoteState, boolean>>>({});
  useRefresh(useCallback(async signal => {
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
            signal, cache: 'no-store',
          });
          if (!response.ok) throw new Error();
          quote = (await response.json()).value[0];
          if (!quote || !Number.isFinite(quote.cotacaoVenda) || quote.cotacaoVenda <= 0 ||
              !/^\d{4}-\d{2}-\d{2}/.test(quote.dataHoraCotacao)) throw new Error();
          if (signal.aborted) return;
          const received = quote;
          setQuotes(previous => received.dataHoraCotacao >= (previous[code]?.dataHoraCotacao ?? '')
            ? { ...previous, [code]: received } : previous);
          setFailed(previous => ({ ...previous, [code]: false }));
        } catch {
          setFailed(previous => ({ ...previous, [code]: true }));
        }
      }));
  }, []));

  return currencies.map(({ code, name }) => {
    const quote = quotes[code];
    return (
      <article className="producer-quote" key={code}>
        <h3><CurrencyFlags code={code} />{name}</h3>
        <span>PTAX · Venda</span>
        <strong>{quote ? currencyFormat.format(quote.cotacaoVenda) : failed[code] ? 'Indisponível' : 'Consultando…'}</strong>
        <small title={quote ? `Cotação de ${quote.dataHoraCotacao.slice(0, 10).split('-').reverse().join('/')}` : undefined}>{today}</small>
        {quote && failed[code] && <small>Último valor salvo</small>}
      </article>
    );
  });
}

export function ProducerPortal() {
  const today = usePortalDate();
  return (
    <section className="container section producer-portal" id="portal" aria-labelledby="portal-titulo">
      <h2 className="section-title" id="portal-titulo">Portal do Produtor</h2>
      <div id="cotacoes" className="producer-quote-grid" aria-label="Cotações agrícolas e de câmbio" data-reveal>
        <FarmQuotes today={today} />
        <CurrencyQuotes today={today} />
      </div>
      <p className="producer-quote-note">A data indica o dia de hoje. Os valores seguem o último boletim disponível de cada fonte. Fontes agrícolas · Agrolink e Cepea/Esalq. <a href="https://dadosabertos.bcb.gov.br/dataset/taxas-de-cambio-todos-os-boletins-diarios" target="_blank" rel="noreferrer">Câmbio · Banco Central</a></p>
      <WeatherPanel />
    </section>
  );
}
