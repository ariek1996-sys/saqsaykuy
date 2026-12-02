// Datos base y utilidades compartidas de Restaurante Saqsaykuy

export const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: 'Lomo saltado',
    category: 'Platos criollos',
    price: 48,
    status: 'disponible',
    badge: 'El favorito de la casa',
    desc: 'Lomo fino al wok, cebolla roja, tomate y papas doradas. Acompañado de arroz blanco.',
    image: './images/platos/lomo-saltado.jpg',
    orders: 34,
    sales: 1632
  },
  {
    id: 2,
    name: 'Ají de gallina',
    category: 'Platos criollos',
    price: 36,
    status: 'disponible',
    badge: 'Tradición criolla',
    desc: 'Pechuga deshilachada en crema sedosa de ají amarillo, nueces, huevo duro y aceituna botija.',
    image: './images/platos/aji-de-gallina.jpg',
    orders: 26,
    sales: 936
  },
  {
    id: 3,
    name: 'Causa limeña',
    category: 'Platos criollos',
    price: 29,
    status: 'disponible',
    badge: 'Entrada clásica',
    desc: 'Papa amarilla prensada con ají y limón, rellena de palta fuerte y pechuga al punto.',
    image: './images/platos/causa-limena.jpg',
    orders: 21,
    sales: 609
  },
  {
    id: 10,
    name: 'Ceviche clásico',
    category: 'Platos criollos',
    price: 46,
    status: 'disponible',
    badge: 'Pesca del día',
    desc: 'Pesca blanca fresca marinada en leche de tigre al momento, camote glaseado, choclo y cancha chullpi.',
    image: './images/platos/ceviche-clasico.jpg',
    orders: 31,
    sales: 1426
  },
  {
    id: 11,
    name: 'Arroz con pato a la norteña',
    category: 'Platos criollos',
    price: 54,
    status: 'disponible',
    badge: 'Especial norteño',
    desc: 'Pierna de pato dorada en chicha de jora y arroz al culantro fresco, servida con salsa criolla.',
    image: './images/platos/arroz-con-pato.jpg',
    orders: 19,
    sales: 1026
  },
  {
    id: 12,
    name: 'Seco de asado de tira',
    category: 'Platos criollos',
    price: 52,
    status: 'disponible',
    badge: 'Cocción lenta 6h',
    desc: 'Asado de tira braseado en culantro y chicha de jora, acompañado de frejoles canarios y arroz blanco.',
    image: './images/platos/seco-de-res.jpg',
    orders: 17,
    sales: 884
  },
  {
    id: 13,
    name: 'Anticuchos de corazón',
    category: 'Platos criollos',
    price: 34,
    status: 'disponible',
    badge: 'A la parrilla',
    desc: 'Brochetas de corazón de res marinadas en ají panca, con papa dorada, choclo y ají carretillero.',
    image: './images/platos/anticuchos.jpg',
    orders: 23,
    sales: 782
  },
  {
    id: 14,
    name: 'Tacu tacu con lomo al jugo',
    category: 'Platos criollos',
    price: 50,
    status: 'disponible',
    badge: 'Recomendación del chef',
    desc: 'Crocante mezcla de frejol canario y arroz coronada con jugoso lomo al wok y salsa criolla.',
    image: './images/platos/tacu-tacu.jpg',
    orders: 15,
    sales: 750
  },
  {
    id: 4,
    name: 'Pisco sour',
    category: 'Bebidas',
    price: 29,
    status: 'disponible',
    badge: 'Clásico peruano · 4 oz',
    desc: 'Pisco 100% uva quebranta, limón sutil, jarabe de goma y gotas de amargo de angostura.',
    image: './images/platos/pisco-sour.jpg',
    orders: 38,
    sales: 1102
  },
  {
    id: 5,
    name: 'Chicha morada',
    category: 'Bebidas',
    price: 12,
    status: 'disponible',
    badge: 'De maíz morado',
    desc: 'Elaborada artesanalmente con piña golden, manzana, canela, clavo de olor y limón sutil.',
    image: './images/platos/chicha-morada.jpg',
    orders: 42,
    sales: 504
  },
  {
    id: 6,
    name: 'Refresco de maracuyá',
    category: 'Bebidas',
    price: 12,
    status: 'disponible',
    badge: '100% fruta',
    desc: 'Jugo natural de maracuyá maduro con toque refrescante de hierbabuena.',
    image: './images/platos/refresco-maracuya.jpg',
    orders: 24,
    sales: 288
  },
  {
    id: 15,
    name: 'Chilcano clásico de maracuyá',
    category: 'Bebidas',
    price: 26,
    status: 'disponible',
    badge: 'Barra peruana',
    desc: 'Pisco acholado, ginger ale artesanal, limón sutil, zumo de maracuyá fresco y hielo cristalino.',
    image: './images/platos/chilcano-maracuya.jpg',
    orders: 20,
    sales: 520
  },
  {
    id: 16,
    name: 'Emoliente artesanal helado',
    category: 'Bebidas',
    price: 14,
    status: 'disponible',
    badge: 'Hierbas andinas',
    desc: 'Infusión fría de cebada tostada, linaza, cola de caballo, membrillo y gotas de limón.',
    image: './images/platos/emoliente-helado.jpg',
    orders: 16,
    sales: 224
  },
  {
    id: 7,
    name: 'Suspiro a la limeña',
    category: 'Postres',
    price: 18,
    status: 'disponible',
    badge: 'Receta de familia',
    desc: 'Manjar blanco suave de yemas con merengue al vino oporto y canela fresca molida.',
    image: './images/platos/suspiro-limena.jpg',
    orders: 25,
    sales: 450
  },
  {
    id: 8,
    name: 'Picarones',
    category: 'Postres',
    price: 16,
    status: 'agotado',
    badge: 'Miel de higos',
    desc: 'Aros crujientes de camote y zapallo bañados en miel tibia aromatizada de higos y naranja.',
    image: './images/platos/picarones.jpg',
    orders: 0,
    sales: 0
  },
  {
    id: 9,
    name: 'Mazamorra morada',
    category: 'Postres',
    price: 14,
    status: 'disponible',
    badge: 'Con frutas secas',
    desc: 'Postre tradicional de maíz morado con guindones, orejones de durazno y canela.',
    image: './images/platos/mazamorra-morada.jpg',
    orders: 14,
    sales: 196
  },
  {
    id: 17,
    name: 'Arroz con leche clásico',
    category: 'Postres',
    price: 15,
    status: 'disponible',
    badge: 'Tradición limeña',
    desc: 'Cremoso arroz cocido con leche evaporada, cáscara de naranja, pasas rubias y canela molida.',
    image: './images/platos/arroz-con-leche.jpg',
    orders: 13,
    sales: 195
  },
  {
    id: 18,
    name: 'Torta tres leches de lúcuma',
    category: 'Postres',
    price: 22,
    status: 'disponible',
    badge: 'Especial de la casa',
    desc: 'Bizcochuelo embebido en tres leches con mousse artesanal de lúcuma peruana y virutas de cacao.',
    image: './images/platos/tres-leches-lucuma.jpg',
    orders: 18,
    sales: 396
  }
];

export const INITIAL_RESERVATION = {
  name: '',
  phone: '',
  guests: 2,
  time: '20:00',
  duration: 90,
  table: '',
  notes: ''
};

export const AMBIENTES_DATA = [
  {
    name: 'Salón Principal',
    zone: 'Mesas 1, 3 y 5',
    desc: 'Lámparas tejidas en fibras naturales, maderas cálidas y luz tenue.',
    img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80',
    btn: 'Reservar en Salón'
  },
  {
    name: 'Terraza al Aire Libre',
    zone: 'Mesas 2 y 4',
    desc: 'Ambiente fresco y ventilado con plantas nativas para almorzar o brindar.',
    img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80',
    btn: 'Reservar en Terraza'
  },
  {
    name: 'Salón Privado Cava',
    zone: 'Mesa 6 (Hasta 8p)',
    desc: 'Mesa imperial exclusiva y privacidad absoluta para celebraciones.',
    img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
    btn: 'Reservar Salón Privado'
  }
];

export const RESTAURANT_ZONES = [
  { id: 'salón', name: 'Salón', title: 'Salón Principal', desc: 'Maderas cálidas y luz tenue', icon: '🍷' },
  { id: 'terraza', name: 'Terraza', title: 'Terraza Barranco', desc: 'Ambiente fresco al aire libre', icon: '🌿' },
  { id: 'privado', name: 'Privado', title: 'Salón Privado Cava', desc: 'Exclusividad y privacidad VIP', icon: '👑' }
];

export const TURN_HOURS = ['13:00', '14:00', '15:00', '19:00', '20:00', '21:00', '22:00'];

export const WEEKLY_SALES_DATA = [
  { day: 'Lun', val: 55, amount: 2150, h: '55%' },
  { day: 'Mar', val: 72, amount: 2480, h: '72%' },
  { day: 'Mié', val: 68, amount: 2390, h: '68%' },
  { day: 'Jue', val: 82, amount: 2840, h: '82%' },
  { day: 'Vie', val: 94, amount: 3120, h: '94%' },
  { day: 'Sáb', val: 100, amount: 3820, h: '100%' },
  { day: 'Dom', val: 88, amount: 3248, h: '88%', gold: true }
];

export const DEPOSIT_AMOUNT_PEN = 50;

export function prettyDate(d) {
  if (!d) return '';
  return new Date(d + 'T12:00:00').toLocaleDateString('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
}

export function formatSoles(amount) {
  const num = Number(amount) || 0;
  return `S/ ${Number.isInteger(num) ? `${num}.00` : num.toFixed(2)}`;
}
