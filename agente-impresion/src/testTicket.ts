import { renderTicketPreview } from './ticketFormatter';
import { Pedido, PedidoItem } from './types';

const samplePedido: Pedido = {
  id: '9a2c4f18-4b7d-4e51-9b10-001122334455',
  numero_pedido: '1048',
  tipo: 'delivery',
  es_delivery: true,
  observaciones: 'Cubiertos descartables para 2 personas, salsa extra aparte.',
  confirmado: true,
  impreso: false,
  created_at: new Date().toISOString(),
  cliente_nombre: 'Valeria Mendoza',
  cliente_telefono: '987 654 321',
  direccion_entrega: 'Av. Larco 742, Dpto 402',
  referencia_entrega: 'Edificio esquina con calle Shell, timbre 402',
  metodo_pago: 'Yape / Plin',
};

const sampleItemsCocina: PedidoItem[] = [
  {
    id: '1',
    pedido_id: samplePedido.id,
    nombre: 'Fettuccini a la Huancaina',
    cantidad: 2,
    area_preparacion: 'cocina',
    opciones: [
      { grupo: 'Proteina adicional', valor: 'Lomo Saltado (+S/ 8)' },
      { grupo: 'Termino carne', valor: '3/4' },
    ],
    observaciones: 'Poco aji en la salsa, queso aparte',
  },
  {
    id: '2',
    pedido_id: samplePedido.id,
    nombre: 'Penne al Pesto',
    cantidad: 1,
    area_preparacion: 'cocina',
    opciones: [{ grupo: 'Proteina adicional', valor: 'Pechuga a la Plancha (+S/ 13)' }],
    observaciones: null,
  },
];

const sampleItemsBarra: PedidoItem[] = [
  {
    id: '3',
    pedido_id: samplePedido.id,
    nombre: 'Pisco Sour Clasico',
    cantidad: 2,
    area_preparacion: 'barra',
    opciones: [{ grupo: 'Hielo', valor: 'Normal' }],
    observaciones: 'Con doble gota de amargo de angostura',
  },
  {
    id: '4',
    pedido_id: samplePedido.id,
    nombre: 'Corona Margarita',
    cantidad: 1,
    area_preparacion: 'barra',
    opciones: [{ grupo: 'Borde', valor: 'Sal y limon' }],
  },
];

console.log('--- PRUEBA TICKET COCINA (48 CARACTERES) ---');
console.log(
  renderTicketPreview({
    localNombre: 'CATARSIS RESTO - BAR',
    localSubtitulo: 'Comanda de Preparacion',
    area: 'cocina',
    pedido: samplePedido,
    items: sampleItemsCocina,
  })
);

console.log('\n--- PRUEBA TICKET BARRA (48 CARACTERES) ---');
console.log(
  renderTicketPreview({
    localNombre: 'CATARSIS RESTO - BAR',
    localSubtitulo: 'Comanda de Preparacion',
    area: 'barra',
    pedido: samplePedido,
    items: sampleItemsBarra,
  })
);
