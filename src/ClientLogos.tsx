const images = import.meta.glob([
  '../img/clientes/*.{png,jpg,jpeg,jfif,webp}',
  '!../img/clientes/cliente_{14,23,24}.*', // Syage, JC Barroso e Alpinia
], { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

const clientNames: Record<number, string> = {
  1: 'Orfeu Cafés Especiais', 2: 'Labareda', 3: 'Grupo Bolsa Agronegócios',
  4: 'Bolsa Irriga', 5: 'Casa do Café', 6: 'Guapuã Armazéns', 7: 'Alta Café',
  8: 'SyAgri Agronegócios', 9: 'Regional Agro', 10: 'Agro Tech', 11: 'Cerca Viva',
  12: 'inpEV', 13: 'Núcleo Agrícola', 15: 'Via Agrícola', 16: 'Grupo Soberana',
  17: 'Ataca Agro', 18: 'Ibitiá', 19: 'Sindicatos dos Produtores Rurais',
  20: 'Agrosales', 21: 'Massey Ferguson', 22: 'Farm Bio',
};

// Enquadramentos em pixels que retiram as margens de cada arquivo.
type LogoCrop = [sourceWidth: number, left: number, top: number, width: number, height: number];
const crops: Record<number, LogoCrop> = {
  3: [523, 13, 119, 497, 284],
  4: [320, 43, 96, 226, 124],
  5: [447, 36, 103, 373, 191],
  6: [225, 0, 32, 225, 140],
  8: [225, 23, 61, 180, 103],
  9: [150, 0, 50, 150, 51],
  10: [200, 0, 81, 200, 48],
  13: [225, 5, 61, 212, 103],
  15: [225, 25, 68, 192, 97],
  16: [512, 21, 11, 470, 490],
  17: [447, 12, 168, 425, 93],
  19: [738, 10, 35, 721, 203],
  20: [200, 2, 43, 196, 113],
  21: [738, 124, 75, 517, 255],
  22: [300, 26, 29, 254, 249],
};

const positions: Record<number, number> = { 6: 8, 8: 6, 7: 9, 9: 7 };

const logos = Object.entries(images)
  .map(([path, url]) => ({ path, url, id: Number(path.match(/cliente_(\d+)/)?.[1]) || 0 }))
  .sort((a, b) => (positions[a.id] ?? a.id) - (positions[b.id] ?? b.id));

export function ClientLogos() {
  return (
    <div className="client-logos">
      {logos.map(logo => <ClientLogo key={logo.id} {...logo} />)}
    </div>
  );
}

function ClientLogo({ path, url, id }: typeof logos[number]) {
  const alt = clientNames[id] ?? 'Logotipo de cliente';
  const crop = crops[id];
  if (!crop) {
    return <div className="client-logo" key={path}><img src={url} alt={alt} /></div>;
  }

  const [sourceWidth, left, top, width, height] = crop;
  return (
    <div className="client-logo" key={path}>
      <div className="client-logo-crop" style={{ aspectRatio: width / height, width: `calc(var(--client-logo-height) * ${width / height})` }}>
        <img
          src={url}
          alt={alt}
          style={{ width: `${sourceWidth / width * 100}%`, left: `${-left / width * 100}%`, top: `${-top / height * 100}%` }}
        />
      </div>
    </div>
  );
}

export function PartnerLogos() {
  const partner = (id: number) => {
    const logo = logos.find(item => item.id === id);
    return logo && <ClientLogo {...logo} />;
  };
  return (
    <div className="partner-logos">
      <b className="alta">◎<small>alta<br />mogiana</small></b>
      {partner(3)}
      {partner(4)}
      {partner(6)}
      {partner(2)}
      <b className="redivo">REDIVO</b>
      <b className="shopping">SHOPPING<small>DO AGRICULTOR</small></b>
      <b className="agropec">AGROPEC CP<small>Produtos Agrícolas e Veterinários</small></b>
    </div>
  );
}
