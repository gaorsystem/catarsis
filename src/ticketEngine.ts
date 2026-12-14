export type AreaPreparacion = 'cocina' | 'barra';

export interface SimItemOpcion {
  grupo: string;
  valor: string;
}

export interface SimPedidoItem {
  id: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  area_preparacion: AreaPreparacion;
  opciones: SimItemOpcion[];
  observaciones?: string;
}

export interface SimDatosEntrega {
  nombre: string;
  telefono: string;
  direccion: string;
  referencia: string;
  metodo_pago: string;
}

export interface SimPedido {
  id: string;
  numero_pedido: number;
  tipo: 'mesa' | 'delivery';
  mesa_numero: string;
  observaciones: string;
  confirmado: boolean;
  impreso: boolean;
  impreso_en: string | null;
  created_at: string;
  datos_entrega: SimDatosEntrega;
  items: SimPedidoItem[];
  total: number;
  estadoCocina?: 'pendiente' | 'preparando' | 'listo';
  estadoMozo?: 'esperando' | 'entregado';
  estadoCaja?: 'pendiente' | 'cobrado';
  metodoPagoCobro?: string;
  montoRecibido?: number;
  vuelto?: number;
  cobradoEn?: string;
}

export type StaffRole = 'cocina' | 'mozo' | 'caja' | 'root';

export interface StaffProfile {
  id: string;
  nombre: string;
  rol: StaffRole;
  pin: string; // 4 digitos
  activo: boolean;
  createdAt: string;
}

export const DEFAULT_STAFF_PROFILES: StaffProfile[] = [
  {
    id: 'prof-root',
    nombre: 'Administrador Root',
    rol: 'root',
    pin: '2026',
    activo: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'prof-cocina',
    nombre: 'Cocina Principal',
    rol: 'cocina',
    pin: '1111',
    activo: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'prof-caja',
    nombre: 'Caja Central',
    rol: 'caja',
    pin: '2222',
    activo: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'prof-mozo',
    nombre: 'Mozo Salón',
    rol: 'mozo',
    pin: '3333',
    activo: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

export interface SimQueuedJob {
  pedidoId: string;
  numeroDisplay: string;
  tipoBanner: string;
  createdAt: string;
  attempts: number;
  lastError: string | null;
  awaitingAck: boolean;
  areas: {
    cocina: { required: boolean; printed: boolean; lastError?: string };
    barra: { required: boolean; printed: boolean; lastError?: string };
  };
  pedido: SimPedido;
}

export interface PastaSalsaOption {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen?: string;
  destacado?: string;
}

export interface ProteinaOption {
  id: string;
  nombre: string;
  precioExtra: number;
}

export interface TragoItem {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen?: string;
  destacado?: boolean;
}

export const PASTA_TYPES = ['Espagueti', 'Fettuccini', 'Penne'] as const;

export const PASTA_SALSAS: PastaSalsaOption[] = [
  {
    id: 'huancaina',
    nombre: 'Pasta a la Huancaína',
    descripcion: 'Pasta bañada en nuestra cremosa salsa huancaína tradicional, con toque de queso fresco y ají amarillo.',
    precio: 25,
    imagen: '/src/assets/images/pasta_huancaina_lomo_1797275062230.jpg',
    destacado: 'Especial de la casa',
  },
  {
    id: 'alfredo',
    nombre: 'Pasta Alfredo',
    descripcion: 'En cremosa salsa Alfredo elaborada con mantequilla, crema de leche y queso parmesano.',
    precio: 25,
    imagen: '/src/assets/images/pasta_alfredo_pollo_1797275062787.jpg',
    destacado: 'Clásico cremoso',
  },
  {
    id: 'pesto',
    nombre: 'Pasta al Pesto',
    descripcion: 'Clásica salsa verde aromática elaborada con albahaca fresca, aceite de oliva, ajo y parmesano.',
    precio: 25,
    imagen: '/src/assets/images/pasta_pesto_churrasco_1797275063014.jpg',
    destacado: 'Favorito con churrasco',
  },
  {
    id: 'bolonesa',
    nombre: 'Pasta a la Boloñesa',
    descripcion: 'Clásica salsa italiana de carne molida cocida a fuego lento en salsa de tomate y especias.',
    precio: 25,
  },
];

export const PROTEINAS_ADICIONALES: ProteinaOption[] = [
  { id: 'ninguna', nombre: 'Sin proteína adicional', precioExtra: 0 },
  { id: 'pollo-saltado', nombre: 'Pollo Saltado', precioExtra: 5 },
  { id: 'lomo-saltado', nombre: 'Lomo Saltado', precioExtra: 8 },
  { id: 'pechuga-plancha', nombre: 'Pechuga a la Plancha', precioExtra: 13 },
  { id: 'chuleta', nombre: 'Chuleta', precioExtra: 13 },
  { id: 'churrasco', nombre: 'Churrasco', precioExtra: 20 },
];

export const TRAGOS_DESTACADOS: TragoItem[] = [
  {
    id: 'pisco-sour',
    nombre: 'Pisco Sour',
    descripcion: 'Pisco quebranta, zumo de limón fresco, jarabe, clara batida y gotas de amargo de angostura.',
    precio: 25,
    imagen: '/src/assets/images/cocktail_pisco_sour_1797275063458.jpg',
    destacado: true,
  },
  {
    id: 'corona-margarita',
    nombre: 'Corona Margarita',
    descripcion: 'Margarita frozen de limón con borde de sal y coronita invertida bien helada.',
    precio: 32,
    imagen: '/src/assets/images/cocktail_corona_aperol_1797275063778.jpg',
    destacado: true,
  },
  {
    id: 'machu-picchu',
    nombre: 'Machu Picchu',
    descripcion: 'Capas vibrantes de granadina, jugo de naranja, pisco y menta fresca.',
    precio: 25,
    imagen: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.59.55_AM_f3ad85bd.jpeg',
    destacado: true,
  },
];

export const TRAGOS_CARTA: TragoItem[] = [
  { id: 'cuba-libre', nombre: 'Cuba Libre', descripcion: 'Ron añejo, cola y limón', precio: 24 },
  { id: 'chilcano', nombre: 'Chilcano', descripcion: 'Pisco, ginger ale y limón', precio: 24 },
  { id: 'pisco-sour-lista', nombre: 'Pisco Sour', descripcion: 'Clásico peruano', precio: 25 },
  { id: 'machu-picchu-lista', nombre: 'Machu Picchu', descripcion: 'Trago tricolor', precio: 25 },
  { id: 'mojito', nombre: 'Mojito', descripcion: 'Ron blanco, hierbabuena y lima', precio: 26 },
  { id: 'pina-colada', nombre: 'Piña Colada', descripcion: 'Ron, crema de coco y piña', precio: 26 },
  { id: 'blue-hawaii', nombre: 'Blue Hawaii', descripcion: 'Ron, curaçao azul y piña', precio: 26 },
  { id: 'algarrobina', nombre: 'Algarrobina', descripcion: 'Pisco, leche y algarrobina', precio: 26 },
  { id: 'margarita', nombre: 'Margarita', descripcion: 'Tequila, triple sec y limón', precio: 26 },
  { id: 'gin-tonic', nombre: 'Gin Tonic', descripcion: 'Gin botánico y agua tónica', precio: 26 },
  { id: 'laguna-azul', nombre: 'Laguna Azul', descripcion: 'Vodka, curaçao azul y citrus', precio: 26 },
  { id: 'tequila-sunrise', nombre: 'Tequila Sunrise', descripcion: 'Tequila, naranja y granadina', precio: 26 },
  { id: 'caipirinha', nombre: 'Caipirinha', descripcion: 'Cachaça macerada con lima', precio: 28 },
  { id: 'negroni', nombre: 'Negroni', descripcion: 'Gin, Campari y vermut rosso', precio: 28 },
  { id: 'aperol-spritz', nombre: 'Aperol Spritz', descripcion: 'Aperol, espumante y naranja', precio: 28 },
  { id: 'old-fashioned', nombre: 'Old Fashioned', descripcion: 'Bourbon, angostura y naranja', precio: 28 },
  { id: 'whisky-sour', nombre: 'Whisky Sour', descripcion: 'Whisky, limón y bitter', precio: 28 },
  { id: 'boulevardier', nombre: 'Boulevardier', descripcion: 'Bourbon, Campari y vermut', precio: 30 },
  { id: 'amor-en-llamas', nombre: 'Amor en Llamas', descripcion: 'Coctel flameado de la barra', precio: 30 },
  { id: 'sangria', nombre: 'Sangría (Jarra)', descripcion: 'Vino tinto macerado con frutas', precio: 75 },
];

export const TICKET_WIDTH = 48;

export function wrapTicketText(text: string, maxWidth = TICKET_WIDTH, indent = ''): string[] {
  const clean = text.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const effectiveWidth = Math.max(8, maxWidth - indent.length);
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (word.length > effectiveWidth) {
      if (current) {
        lines.push(`${indent}${current}`);
        current = '';
      }
      let rem = word;
      while (rem.length > effectiveWidth) {
        lines.push(`${indent}${rem.slice(0, effectiveWidth)}`);
        rem = rem.slice(effectiveWidth);
      }
      current = rem;
    } else if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= effectiveWidth) {
      current += ` ${word}`;
    } else {
      lines.push(`${indent}${current}`);
      current = word;
    }
  }
  if (current) lines.push(`${indent}${current}`);
  return lines;
}

export function padTicketColumns(left: string, right: string, width = TICKET_WIDTH): string {
  const l = left.trim();
  const r = right.trim();
  const spaceCount = width - l.length - r.length;
  if (spaceCount >= 1) {
    return `${l}${' '.repeat(spaceCount)}${r}`;
  }
  const availableLeft = Math.max(4, width - r.length - 1);
  return `${l.slice(0, availableLeft)} ${r}`;
}

export function centerTicketLine(text: string, width = TICKET_WIDTH): string {
  const clean = text.trim();
  if (clean.length >= width) return clean.slice(0, width);
  const pad = Math.floor((width - clean.length) / 2);
  return `${' '.repeat(pad)}${clean}`;
}

export function formatTicketHour(iso: string): string {
  const d = new Date(iso);
  const safe = Number.isNaN(d.getTime()) ? new Date() : d;
  const dd = String(safe.getDate()).padStart(2, '0');
  const mm = String(safe.getMonth() + 1).padStart(2, '0');
  const yyyy = safe.getFullYear();
  const hh = String(safe.getHours()).padStart(2, '0');
  const min = String(safe.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

export interface RenderedTicketBlocks {
  banner: string;
  headerLines: string[];
  metaLines: string[];
  bodyLines: string[];
  footerLines: string[];
  plainText: string;
}

export function buildTicketBlocks(
  localNombre: string,
  area: AreaPreparacion,
  pedido: SimPedido
): RenderedTicketBlocks {
  const sepEq = '='.repeat(TICKET_WIDTH);
  const sepDash = '-'.repeat(TICKET_WIDTH);
  const areaItems = pedido.items.filter((i) => i.area_preparacion === area);
  const banner = pedido.tipo === 'delivery' ? 'DELIVERY' : `MESA ${pedido.mesa_numero || '1'}`;
  const areaTag = area === 'barra' ? 'AREA: BARRA' : 'AREA: COCINA';
  const hora = formatTicketHour(pedido.created_at);

  const headerLines = [
    centerTicketLine(localNombre.toUpperCase()),
    centerTicketLine('Comanda de Preparacion'),
    sepEq,
  ];

  const metaLines = [
    sepEq,
    padTicketColumns(`PEDIDO #${pedido.numero_pedido}`, areaTag),
    padTicketColumns('Fecha/Hora:', hora),
    sepDash,
  ];

  const bodyLines: string[] = [];
  for (const item of areaItems) {
    bodyLines.push(...wrapTicketText(`${item.cantidad}x ${item.nombre}`));
    for (const op of item.opciones) {
      if (op.grupo && op.valor) {
        bodyLines.push(...wrapTicketText(`+ ${op.grupo}: ${op.valor}`, TICKET_WIDTH, '   '));
      }
    }
    if (item.observaciones && item.observaciones.trim()) {
      bodyLines.push(...wrapTicketText(`* Obs: ${item.observaciones.trim()}`, TICKET_WIDTH, '   '));
    }
  }

  if (pedido.observaciones.trim()) {
    bodyLines.push(sepDash);
    bodyLines.push('OBSERVACIONES DEL PEDIDO:');
    bodyLines.push(...wrapTicketText(pedido.observaciones));
  }

  if (pedido.tipo === 'delivery') {
    bodyLines.push(sepEq);
    bodyLines.push('DATOS DE ENTREGA (DELIVERY):');
    if (pedido.datos_entrega.nombre) {
      bodyLines.push(...wrapTicketText(`Cliente: ${pedido.datos_entrega.nombre}`));
    }
    if (pedido.datos_entrega.telefono) {
      bodyLines.push(...wrapTicketText(`Tel: ${pedido.datos_entrega.telefono}`));
    }
    if (pedido.datos_entrega.direccion) {
      bodyLines.push(...wrapTicketText(`Dir: ${pedido.datos_entrega.direccion}`));
    }
    if (pedido.datos_entrega.referencia) {
      bodyLines.push(...wrapTicketText(`Ref: ${pedido.datos_entrega.referencia}`));
    }
    if (pedido.datos_entrega.metodo_pago) {
      bodyLines.push(...wrapTicketText(`Pago: ${pedido.datos_entrega.metodo_pago}`));
    }
  }

  const footerLines = [
    sepEq,
    centerTicketLine(`Impreso: ${hora}`),
  ];

  const plainText = [
    ...headerLines,
    centerTicketLine(`[2x] ${banner}`),
    ...metaLines,
    ...bodyLines,
    ...footerLines,
  ].join('\n');

  return {
    banner,
    headerLines,
    metaLines,
    bodyLines,
    footerLines,
    plainText,
  };
}

export function createSampleDemoOrders(): SimPedido[] {
  const now = Date.now();
  return [
    {
      id: 'demo-order-1045',
      numero_pedido: 1045,
      tipo: 'mesa',
      mesa_numero: '4',
      observaciones: 'Servir los tragos junto con las pastas.',
      confirmado: true,
      impreso: true,
      impreso_en: new Date(now - 9 * 60_000).toISOString(),
      created_at: new Date(now - 10 * 60_000).toISOString(),
      datos_entrega: {
        nombre: '',
        telefono: '',
        direccion: '',
        referencia: '',
        metodo_pago: 'Tarjeta / POS',
      },
      items: [
        {
          id: 'demo-item-1',
          nombre: 'Fettuccini a la Huancaína',
          cantidad: 2,
          precioUnitario: 33,
          area_preparacion: 'cocina',
          opciones: [
            { grupo: 'Pasta', valor: 'Fettuccini' },
            { grupo: 'Proteína', valor: 'Lomo Saltado (+S/ 8)' },
          ],
          observaciones: 'Pasta al dente',
        },
        {
          id: 'demo-item-2',
          nombre: 'Pisco Sour',
          cantidad: 2,
          precioUnitario: 25,
          area_preparacion: 'barra',
          opciones: [{ grupo: 'Preparación', valor: 'Clásico peruano' }],
        },
      ],
      total: 116,
      estadoCocina: 'listo',
      estadoMozo: 'esperando',
      estadoCaja: 'pendiente',
    },
    {
      id: 'demo-order-1046',
      numero_pedido: 1046,
      tipo: 'delivery',
      mesa_numero: '',
      observaciones: 'Llamar al llegar a portería.',
      confirmado: true,
      impreso: true,
      impreso_en: new Date(now - 5 * 60_000).toISOString(),
      created_at: new Date(now - 6 * 60_000).toISOString(),
      datos_entrega: {
        nombre: 'Camila Mendoza',
        telefono: '987 654 321',
        direccion: 'Av. Javier Prado Este 2450, San Borja',
        referencia: 'Edificio Torre Sur, Dpto 602',
        metodo_pago: 'Yape / Plin',
      },
      items: [
        {
          id: 'demo-item-3',
          nombre: 'Espagueti al Pesto',
          cantidad: 1,
          precioUnitario: 45,
          area_preparacion: 'cocina',
          opciones: [
            { grupo: 'Pasta', valor: 'Espagueti' },
            { grupo: 'Proteína', valor: 'Churrasco (+S/ 20)' },
          ],
          observaciones: 'Término medio',
        },
        {
          id: 'demo-item-4',
          nombre: 'Corona Margarita',
          cantidad: 1,
          precioUnitario: 32,
          area_preparacion: 'barra',
          opciones: [{ grupo: 'Estilo', valor: 'Coronita invertida' }],
        },
      ],
      total: 77,
      estadoCocina: 'preparando',
      estadoMozo: 'esperando',
      estadoCaja: 'pendiente',
    },
    {
      id: 'demo-order-1047',
      numero_pedido: 1047,
      tipo: 'mesa',
      mesa_numero: '9',
      observaciones: '',
      confirmado: true,
      impreso: false,
      impreso_en: null,
      created_at: new Date(now - 2 * 60_000).toISOString(),
      datos_entrega: {
        nombre: '',
        telefono: '',
        direccion: '',
        referencia: '',
        metodo_pago: 'Efectivo',
      },
      items: [
        {
          id: 'demo-item-5',
          nombre: 'Penne Alfredo',
          cantidad: 1,
          precioUnitario: 38,
          area_preparacion: 'cocina',
          opciones: [
            { grupo: 'Pasta', valor: 'Penne' },
            { grupo: 'Proteína', valor: 'Pechuga a la Plancha (+S/ 13)' },
          ],
        },
        {
          id: 'demo-item-6',
          nombre: 'Fettuccini a la Boloñesa',
          cantidad: 1,
          precioUnitario: 25,
          area_preparacion: 'cocina',
          opciones: [{ grupo: 'Pasta', valor: 'Fettuccini' }],
          observaciones: 'Sin queso extra',
        },
      ],
      total: 63,
      estadoCocina: 'pendiente',
      estadoMozo: 'esperando',
      estadoCaja: 'pendiente',
    },
    {
      id: 'demo-order-1044',
      numero_pedido: 1044,
      tipo: 'mesa',
      mesa_numero: '2',
      observaciones: '',
      confirmado: true,
      impreso: true,
      impreso_en: new Date(now - 24 * 60_000).toISOString(),
      created_at: new Date(now - 25 * 60_000).toISOString(),
      datos_entrega: {
        nombre: '',
        telefono: '',
        direccion: '',
        referencia: '',
        metodo_pago: 'Tarjeta / POS',
      },
      items: [
        {
          id: 'demo-item-7',
          nombre: 'Espagueti a la Huancaína',
          cantidad: 1,
          precioUnitario: 25,
          area_preparacion: 'cocina',
          opciones: [{ grupo: 'Pasta', valor: 'Espagueti' }],
        },
        {
          id: 'demo-item-8',
          nombre: 'Mojito Clásico',
          cantidad: 2,
          precioUnitario: 26,
          area_preparacion: 'barra',
          opciones: [{ grupo: 'Estilo', valor: 'Hierbabuena fresca' }],
        },
      ],
      total: 77,
      estadoCocina: 'listo',
      estadoMozo: 'entregado',
      estadoCaja: 'cobrado',
      metodoPagoCobro: 'Tarjeta POS',
      montoRecibido: 77,
      vuelto: 0,
      cobradoEn: new Date(now - 12 * 60_000).toISOString(),
    },
  ];
}
