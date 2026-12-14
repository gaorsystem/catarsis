export type AreaPreparacion = 'cocina' | 'barra';

export type PrinterConnectionMode = 'network' | 'usb';

export interface PrinterAreaConfig {
  area: AreaPreparacion;
  enabled: boolean;
  mode: PrinterConnectionMode;
  interfaceUri: string;
  type: string;
  characterSet: string;
  width: number;
  timeoutMs: number;
}

export interface AgentConfig {
  localNombre: string;
  localSubtitulo: string;
  dryRun: boolean;
  supabaseUrl: string;
  supabaseKey: string;
  pedidosTable: string;
  itemsTable: string;
  queueFilePath: string;
  pollIntervalMs: number;
  maxRetries: number;
  retryBaseDelayMs: number;
  reconnectIntervalMs: number;
  printers: Record<AreaPreparacion, PrinterAreaConfig>;
}

export interface ItemOpcion {
  nombre?: string;
  grupo?: string;
  valor?: string;
  etiqueta?: string;
  label?: string;
  name?: string;
  value?: string;
  precio?: number;
}

export interface PedidoItem {
  id: string;
  pedido_id: string;
  nombre: string;
  cantidad: number;
  area_preparacion: AreaPreparacion | string;
  opciones?: ItemOpcion[] | Record<string, string | string[]> | string | null;
  observaciones?: string | null;
  notas?: string | null;
  precio_unitario?: number | null;
  subtotal?: number | null;
}

export interface DatosEntrega {
  nombre?: string | null;
  telefono?: string | null;
  direccion?: string | null;
  referencia?: string | null;
  distrito?: string | null;
  metodo_pago?: string | null;
  vuelto_de?: number | null;
}

export interface Pedido {
  id: string;
  numero_pedido?: string | number | null;
  numero?: string | number | null;
  codigo?: string | null;
  tipo?: 'mesa' | 'delivery' | 'para_llevar' | string | null;
  es_delivery?: boolean | null;
  mesa_numero?: string | number | null;
  mesa?: string | number | null;
  observaciones?: string | null;
  notas?: string | null;
  confirmado: boolean;
  impreso: boolean;
  impreso_en?: string | null;
  created_at?: string | null;
  confirmado_en?: string | null;
  // Campos planos opcionales para delivery
  cliente_nombre?: string | null;
  cliente_telefono?: string | null;
  direccion_entrega?: string | null;
  direccion?: string | null;
  referencia_entrega?: string | null;
  referencia?: string | null;
  metodo_pago?: string | null;
  datos_entrega?: DatosEntrega | null;
  total?: number | null;
}

export interface PedidoCompleto {
  pedido: Pedido;
  items: PedidoItem[];
}

export interface AreaJobStatus {
  required: boolean;
  printed: boolean;
  lastError?: string;
}

export interface QueuedPrintJob {
  pedidoId: string;
  numeroDisplay: string;
  createdAt: string;
  updatedAt: string;
  attempts: number;
  nextRetryAt: number;
  lastError: string | null;
  /** Estado por area: evita reimprimir cocina si solo fallo barra */
  areas: Record<AreaPreparacion, AreaJobStatus>;
  /** True cuando todas las areas requeridas imprimieron pero falta marcar impreso=true en Supabase */
  awaitingAck: boolean;
  /** Snapshot del pedido y sus items para poder imprimir aunque no haya internet */
  snapshot?: PedidoCompleto;
}

export interface LocalQueueFile {
  version: number;
  updatedAt: string;
  jobs: Record<string, QueuedPrintJob>;
}
