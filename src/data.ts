import meeting from '../img/servicos/sala_reuniao.png';
import warehouse from '../img/servicos/galpao.png';
import land from '../img/servicos/protecao_terra.png';
import fog1 from '../img/servicos/neblina.png';
import fog2 from '../img/servicos/neblina_2.png';
import fogImage from '../img/servicos/gerador_neblina.jpeg';
import alarmImage from '../img/servicos/cameras_intligentes.jpg';
import cameraImage from '../img/servicos/inteligencia_artificial.png';
import { Camera, ShieldCheck, Fence, CloudFog, Tractor, Building2, Sun, Warehouse, HardHat, Building, House } from 'lucide-react';

export const budgetPhone = '(16) 99117-5858';
export const budgetWhatsapp = `https://wa.me/55${budgetPhone.replace(/\D/g, '')}`;
export const company = { phone: budgetPhone, whatsapp: budgetWhatsapp, instagram: 'https://www.instagram.com/queroseguranca/', email: 'contato@queroseguranca.com', addresses: ['Matriz: Avenida Doutor Paulo Borges de Oliveira, 1605 – Ituverava/SP', 'Filial: Rua Camargo MMDC, 5901 – Vila Santa Terezinha – Franca/SP'] };
export const services = [
  {
    title: 'Câmeras inteligentes, alarmes e sensores', footerTitle: 'Alarmes e sensores', photos: [alarmImage, meeting], icon: Camera, siren: true,
    description: 'Câmeras inteligentes e sensores monitoram acessos e áreas protegidas e podem acionar o alarme.',
    details: 'As câmeras analisam as imagens para identificar eventos, como a entrada de uma pessoa em uma área restrita. Os sensores podem detectar movimento ou a abertura de portas e janelas. Conforme a configuração, o sistema envia um alerta ou aciona a sirene. Você pode conferir as imagens para entender o que aconteceu.',
  },
  {
    title: 'Inteligência artificial aplicada à prevenção', footerTitle: 'Inteligência artificial', photos: [cameraImage], icon: ShieldCheck,
    description: 'Monitoramento 24h com inteligência artificial para detectar situações suspeitas.',
    details: 'As câmeras são integradas à central de monitoramento. A análise de vídeo ajuda a identificar movimentações que merecem atenção e fornece contexto para a equipe avaliar a ocorrência e acionar o protocolo combinado com o cliente.',
  },
  {
    title: 'Gerador de neblina e recursos de proteção', footerTitle: 'Gerador de neblina', photos: [fogImage, fog1, fog2], icon: CloudFog,
    description: 'O gerador libera neblina para reduzir a visibilidade durante uma ocorrência.',
    details: 'Em ambientes selecionados, o gerador de neblina pode ser integrado ao sistema de segurança. A equipe avalia as características do espaço, instala os equipamentos e configura o acionamento conforme as necessidades do local.',
  },
  {
    title: 'Proteção de propriedades rurais, galpões e armazéns', footerTitle: 'Proteção rural', photos: [warehouse, land], icon: Fence,
    description: 'Projetos sob medida para proteger entradas, perímetros e áreas de armazenamento.',
    details: 'O projeto começa com o levantamento das áreas que precisam de proteção. A equipe considera acessos, estruturas e rotinas de operação para combinar monitoramento, sensores, câmeras e controle de acesso.',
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
