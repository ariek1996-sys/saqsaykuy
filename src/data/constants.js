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
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
    orders: 22,
    sales: 1530
  },
  {
    id: 2,
    name: 'Ají de gallina',
    category: 'Platos criollos',
    price: 36,
    status: 'disponible',
    badge: 'Tradición criolla',
    desc: 'Pechuga deshilachada en crema sedosa de ají amarillo, nueces, huevo duro y aceituna botija.',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
    orders: 14,
    sales: 864
  },
  {
    id: 3,
    name: 'Causa limeña',
    category: 'Platos criollos',
    price: 29,
    status: 'disponible',
    badge: '',
    desc: 'Papa amarilla prensada con ají y limón, rellena de palta fuerte y pechuga al punto.',
    image: 'https://images.unsplash.com/photo-1535400255456-984241443b29?auto=format&fit=crop&w=600&q=80',
    orders: 11,
    sales: 319
  },
  {
    id: 4,
    name: 'Pisco sour',
    category: 'Bebidas',
    price: 29,
    status: 'disponible',
    badge: 'Clásico peruano · 4 oz',
    desc: 'Pisco 100% uva quebranta, limón sutil, jarabe de goma y gotas de amargo de angostura.',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=600&q=80',
    orders: 18,
    sales: 504
  },
  {
    id: 5,
    name: 'Chicha morada',
    category: 'Bebidas',
    price: 12,
    status: 'disponible',
    badge: 'De maíz morado',
    desc: 'Elaborada artesanalmente con piña golden, manzana, canela, clavo de olor y limón sutil.',
    image: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=600&q=80',
    orders: 28,
    sales: 336
  },
  {
    id: 6,
    name: 'Refresco de maracuyá',
    category: 'Bebidas',
    price: 12,
    status: 'disponible',
    badge: '100% fruta',
    desc: 'Jugo natural de maracuyá maduro con toque refrescante de hierbabuena.',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
    orders: 16,
    sales: 192
  },
  {
    id: 7,
    name: 'Suspiro a la limeña',
    category: 'Postres',
    price: 18,
    status: 'disponible',
    badge: 'Receta de familia',
    desc: 'Manjar blanco suave de yemas con merengue al vino oporto y canela fresca molida.',
    image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80',
    orders: 15,
    sales: 270
  },
  {
    id: 8,
    name: 'Picarones',
    category: 'Postres',
    price: 16,
    status: 'agotado',
    badge: 'Miel de higos',
    desc: 'Aros crujientes de camote y zapallo bañados en miel tibia aromatizada de higos y naranja.',
    image: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80',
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
    image: 'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=600&q=80',
    orders: 8,
    sales: 112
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

export function formatCurrency(amountPen, currency = 'PEN', usdRate = 0.27) {
  const num = Number(amountPen) || 0;
  if (currency === 'USD') {
    const converted = num * (Number(usdRate) || 0.27);
    return `US$ ${converted.toFixed(2)}`;
  }
  return `S/ ${Number.isInteger(num) ? `${num}.00` : num.toFixed(2)}`;
}

export function describeWeatherCode(code) {
  const map = {
    0: { label: 'Cielo despejado', icon: '☀️', terraceIdeal: true },
    1: { label: 'Mayormente despejado', icon: '🌤️', terraceIdeal: true },
    2: { label: 'Parcialmente nublado', icon: '⛅', terraceIdeal: true },
    3: { label: 'Nublado', icon: '☁️', terraceIdeal: true },
    45: { label: 'Neblina costera', icon: '🌫️', terraceIdeal: false },
    48: { label: 'Neblina densa', icon: '🌫️', terraceIdeal: false },
    51: { label: 'Llovizna ligera', icon: '🌦️', terraceIdeal: false },
    53: { label: 'Llovizna moderada', icon: '🌧️', terraceIdeal: false },
    61: { label: 'Lluvia ligera', icon: '🌧️', terraceIdeal: false },
    63: { label: 'Lluvia moderada', icon: '🌧️', terraceIdeal: false },
    80: { label: 'Chubascos breves', icon: '🌦️', terraceIdeal: false }
  };
  return map[code] || { label: 'Clima templado limeño', icon: '🌤️', terraceIdeal: true };
}
