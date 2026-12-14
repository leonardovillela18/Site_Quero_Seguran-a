import fogImage from '../img/servicos/gerador_neblina.jpeg';
import alarmImage from '../img/servicos/cameras_intligentes.jpg';
import cameraImage from '../img/servicos/inteligencia_artificial.png';
import { Camera, ShieldCheck, Fence, CloudFog, Tractor, Building2, Sun, Warehouse, HardHat, Building, House } from 'lucide-react';

export const company = { phone: '(16) 99362-3232', whatsapp: 'https://wa.me/5516993623232', instagram: 'https://www.instagram.com/queroseguranca/', email: 'contato@queroseguranca.com', addresses: ['Matriz: Avenida Doutor Paulo Borges de Oliveira, 1605 – Ituverava/SP', 'Filial: Rua Camargo MMDC, 5901 – Vila Santa Terezinha – Franca/SP'] };
export const budgetPhone = '(16) 99117-5858';
export const budgetWhatsapp = `https://wa.me/55${budgetPhone.replace(/\D/g, '')}`;
const servicePhoto = (id: string, local: string) => ({
  src: `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1100&q=80`,
  fallback: `${import.meta.env.BASE_URL}images/${local}.jpg`,
});
const servicePhotos = {
  camera: { src: cameraImage },
  alarm: { src: alarmImage },
  sensor: servicePhoto('1558618666-fcd25c85cd64', 'parceiro-indicador'),
  fog: { src: fogImage },
  farm: servicePhoto('1500382017468-9049fed747ef', 'carrossel-fazenda'),
  warehouse: servicePhoto('1586528116311-ad8dd3c8310d', 'projeto-campo-armazem'),
};

export const services = [
  {
    title: 'Câmeras inteligentes, alarmes e sensores', image: servicePhotos.alarm, icon: Camera, siren: true,
    description: 'Sirene de alerta, câmeras e cabo sensor microfônico para proteger acessos e perímetros.',
    details: 'O cabo sensor microfônico detecta vibrações no perímetro. Câmeras e alarmes complementam essa cobertura. Quando há uma detecção, o sistema pode enviar um alerta para avaliação e acionar a sirene de acordo com o projeto.',
    gallery: [servicePhotos.alarm, servicePhotos.camera, servicePhotos.sensor],
  },
  {
    title: 'Inteligência artificial aplicada à prevenção', image: servicePhotos.camera, icon: ShieldCheck,
    description: 'Monitoramento 24h com inteligência artificial para detectar situações suspeitas.',
    details: 'As câmeras são integradas à central de monitoramento. A análise de vídeo ajuda a identificar movimentações que merecem atenção e fornece contexto para a equipe avaliar a ocorrência e acionar o protocolo combinado com o cliente.',
    gallery: [servicePhotos.camera, servicePhotos.sensor],
  },
  {
    title: 'Gerador de neblina e recursos de proteção', image: servicePhotos.fog, icon: CloudFog,
    description: 'O gerador libera neblina para reduzir a visibilidade durante uma ocorrência.',
    details: 'Em ambientes selecionados, o gerador de neblina pode ser integrado ao sistema de segurança. A equipe avalia as características do espaço, instala os equipamentos e configura o acionamento conforme as necessidades do local.',
    gallery: [servicePhotos.fog, servicePhotos.warehouse],
  },
  {
    title: 'Proteção de propriedades rurais, galpões e armazéns', image: servicePhotos.farm, icon: Fence,
    description: 'Projetos sob medida para proteger entradas, perímetros e áreas de armazenamento.',
    details: 'O projeto começa com o levantamento das áreas que precisam de proteção. A equipe considera acessos, estruturas e rotinas de operação para combinar monitoramento, sensores, câmeras e controle de acesso.',
    gallery: [servicePhotos.farm, servicePhotos.warehouse, servicePhotos.sensor],
  },
];
export const segments = [
 {title:'Fazendas',image:'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80',icon:Tractor,description:'Proteção para entradas, sedes, galpões, maquinários, terreiros de café e lavouras.'},
 {title:'Revendas agrícolas',image:'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80',icon:Building2,description:'Proteção para acessos, laterais, telhados e áreas internas, com câmeras e sensores.'},
 {title:'Usinas solares',image:'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=80',icon:Sun,description:'Monitoramento com softwares, câmeras e alarmes para proteger a área da usina.'},
 {title:'Galpões',image:'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80',icon:Warehouse,description:'Proteção dos acessos e controle de entrada e saída.'},
 {title:'Construções',image:'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80',icon:HardHat,description:'Monitoramento da obra e acompanhamento de sua evolução.'},
 {title:'Condomínios',image:'https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=900&q=80',icon:Building,description:'Proteção de perímetros, guaritas e acessos com câmeras e botão S.O.S.'},
 {title:'Residências',image:'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',icon:House,description:'Proteção com softwares, câmeras, botão S.O.S. e acompanhamento de entrada e saída.'}
];
export const clients = ['Orfeu Café','Labareda Café','Bolsa Agronegócios','Bolsa Irriga','Casa do Café','Guapuã Armazéns','Alta Café','SyAgri Agronegócios','Regional Agro','Agro Tech','Cerca Viva','inpeV','Núcleo','Via Agrícola','Soberana','Ataca Agro','Ibitiá Agro','Agrosales','Oimasa','Farm Bio','Cintra Alves','Mantovani','Camparoma','Rede do Campo','Della Vita'];
