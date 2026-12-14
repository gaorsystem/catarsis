import { LocalPrintQueue } from './localQueue';
import { PrinterManager } from './printerManager';
import { RealtimeStatus, SupabaseOrderService } from './supabaseService';
import { normalizeArea, resolveOrderNumber } from './ticketFormatter';
import {
  AgentConfig,
  AreaPreparacion,
  Pedido,
  PedidoCompleto,
  PedidoItem,
} from './types';

export class PrintAgent {
  private readonly config: AgentConfig;
  private readonly supabase: SupabaseOrderService;
  private readonly printers: PrinterManager;
  private readonly queue: LocalPrintQueue;

  private readonly inFlightOrders = new Set<string>();
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private queueTimer: ReturnType<typeof setInterval> | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  private isRealtimeConnected = false;
  private isSupabaseReachable = true;
  private isShuttingDown = false;
  private isProcessingQueue = false;

  constructor(config: AgentConfig) {
    this.config = config;
    this.supabase = new SupabaseOrderService(config);
    this.printers = new PrinterManager(config);
    this.queue = new LocalPrintQueue(
      config.queueFilePath,
      config.maxRetries,
      config.retryBaseDelayMs
    );
  }

  public async start(): Promise<void> {
    this.logBanner();
    await this.checkPrintersAtStartup();

    // 1. Suscribirse a Supabase Realtime
    await this.connectRealtime();

    // 2. Sincronizar pedidos pendientes en BD (por si llegaron mientras el agente estuvo apagado)
    await this.syncPendingOrdersFromSupabase();

    // 3. Procesar inmediatamente cualquier trabajo guardado en la cola JSON local
    await this.processLocalQueue();

    // 4. Timer para vaciar cola local y reintentar fallos
    this.queueTimer = setInterval(() => {
      void this.processLocalQueue();
    }, 2000);

    // 5. Polling de respaldo para asegurar cero perdida de pedidos si cae Realtime brevemente
    this.pollTimer = setInterval(() => {
      void this.periodicHealthAndSync();
    }, this.config.pollIntervalMs);
  }

  public async stop(): Promise<void> {
    this.isShuttingDown = true;
    console.log('[Agente] Deteniendo agente de impresion...');
    if (this.pollTimer) clearInterval(this.pollTimer);
    if (this.queueTimer) clearInterval(this.queueTimer);
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    await this.supabase.unsubscribe();
    console.log('[Agente] Agente detenido correctamente.');
  }

  private logBanner(): void {
    console.log('==========================================================');
    console.log(`  AGENTE DE IMPRESION - ${this.config.localNombre}`);
    console.log('==========================================================');
    console.log(`  Modo Dry-Run : ${this.config.dryRun ? 'SI (solo consola)' : 'NO (impresion real)'}`);
    console.log(`  Cola Local   : ${this.config.queueFilePath}`);
    console.log(
      `  Cocina       : ${this.config.printers.cocina.enabled ? `${this.config.printers.cocina.mode} -> ${this.config.printers.cocina.interfaceUri}` : 'DESHABILITADA'}`
    );
    console.log(
      `  Barra        : ${this.config.printers.barra.enabled ? `${this.config.printers.barra.mode} -> ${this.config.printers.barra.interfaceUri}` : 'DESHABILITADA'}`
    );
    console.log('==========================================================');
  }

  private async checkPrintersAtStartup(): Promise<void> {
    for (const area of ['cocina', 'barra'] as AreaPreparacion[]) {
      const status = await this.printers.checkPrinterStatus(area);
      console.log(`[Impresora ${area.toUpperCase()}] ${status.detail}`);
    }
  }

  private async connectRealtime(): Promise<void> {
    if (this.isShuttingDown) return;

    console.log('[Realtime] Conectando canal a Supabase...');
    await this.supabase.subscribeToOrders(
      (pedido) => {
        console.log(
          `[Realtime] Nuevo pedido confirmado recibido: #${resolveOrderNumber(pedido)} (${pedido.id})`
        );
        void this.handleOrder(pedido.id, pedido);
      },
      (status: RealtimeStatus, err?: Error) => {
        this.handleRealtimeStatus(status, err);
      }
    );
  }

  private handleRealtimeStatus(status: RealtimeStatus, err?: Error): void {
    if (status === 'SUBSCRIBED') {
      const wasDisconnected = !this.isRealtimeConnected;
      this.isRealtimeConnected = true;
      this.isSupabaseReachable = true;
      console.log('[Realtime] Suscripcion activa (confirmado=true, impreso=false).');
      if (wasDisconnected) {
        this.queue.resetDueTimesForReconnect();
        void this.syncPendingOrdersFromSupabase();
        void this.processLocalQueue();
      }
      return;
    }

    this.isRealtimeConnected = false;
    console.warn(
      `[Realtime] Estado ${status}${err ? `: ${err.message}` : ''}. Se programara reconexion...`
    );
    this.scheduleRealtimeReconnect();
  }

  private scheduleRealtimeReconnect(): void {
    if (this.isShuttingDown || this.reconnectTimer) return;

    this.reconnectTimer = setTimeout(async () => {
      this.reconnectTimer = null;
      if (this.isShuttingDown) return;

      const reachable = await this.supabase.checkConnectivity();
      if (!reachable) {
        this.isSupabaseReachable = false;
        console.warn('[Red] Sin acceso a Supabase. Reintentando reconexion...');
        this.scheduleRealtimeReconnect();
        return;
      }

      this.isSupabaseReachable = true;
      await this.connectRealtime();
    }, this.config.reconnectIntervalMs);
  }

  private async periodicHealthAndSync(): Promise<void> {
    if (this.isShuttingDown) return;

    const reachable = await this.supabase.checkConnectivity();
    if (!reachable) {
      if (this.isSupabaseReachable) {
        console.warn('[Red] Se perdio conexion con internet/Supabase. La cola JSON local seguira resguardando los pedidos.');
      }
      this.isSupabaseReachable = false;
      this.isRealtimeConnected = false;
      this.scheduleRealtimeReconnect();
      return;
    }

    const recoveredFromOffline = !this.isSupabaseReachable;
    this.isSupabaseReachable = true;

    if (recoveredFromOffline) {
      console.log('[Red] Conexion con Supabase restablecida. Sincronizando cola local y pedidos pendientes...');
      this.queue.resetDueTimesForReconnect();
      if (!this.isRealtimeConnected) {
        await this.connectRealtime();
      }
    }

    await this.syncPendingOrdersFromSupabase();
  }

  private async syncPendingOrdersFromSupabase(): Promise<void> {
    try {
      const pending = await this.supabase.fetchPendingOrders();
      if (pending.length > 0) {
        console.log(`[Sync] Se encontraron ${pending.length} pedido(s) confirmado(s) sin imprimir.`);
      }
      for (const pedido of pending) {
        await this.handleOrder(pedido.id, pedido);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[Sync] No se pudo consultar pedidos en Supabase: ${msg}`);
    }
  }

  private splitItemsByArea(items: PedidoItem[]): Record<AreaPreparacion, PedidoItem[]> {
    const grouped: Record<AreaPreparacion, PedidoItem[]> = {
      cocina: [],
      barra: [],
    };
    for (const item of items) {
      const area = normalizeArea(item.area_preparacion);
      grouped[area].push(item);
    }
    return grouped;
  }

  private async handleOrder(pedidoId: string, knownPedido?: Pedido): Promise<void> {
    if (this.inFlightOrders.has(pedidoId)) {
      return;
    }

    const existingJob = this.queue.getJob(pedidoId);
    if (existingJob && existingJob.awaitingAck) {
      // Ya fue impreso fisicamente; solo falta confirmar en Supabase
      await this.tryAcknowledgeInSupabase(pedidoId, existingJob.numeroDisplay);
      return;
    }

    this.inFlightOrders.add(pedidoId);
    try {
      let snapshot: PedidoCompleto | undefined = existingJob?.snapshot;

      if (!snapshot) {
        try {
          snapshot = await this.supabase.fetchPedidoCompleto(pedidoId, knownPedido);
        } catch (fetchErr) {
          const msg = fetchErr instanceof Error ? fetchErr.message : String(fetchErr);
          const num = knownPedido ? resolveOrderNumber(knownPedido) : pedidoId.slice(0, 8);
          console.warn(`[Cola] Error consultando items de #${num}, guardado en cola JSON: ${msg}`);
          const job = this.queue.upsertJob(pedidoId, num);
          this.queue.scheduleRetry(job.pedidoId, msg);
          return;
        }
      }

      if (snapshot.pedido.impreso === true) {
        this.queue.removeJob(pedidoId);
        return;
      }

      await this.executePrintAndAck(snapshot);
    } finally {
      this.inFlightOrders.delete(pedidoId);
    }
  }

  private async executePrintAndAck(snapshot: PedidoCompleto): Promise<void> {
    const { pedido, items } = snapshot;
    const numeroDisplay = resolveOrderNumber(pedido);
    const grouped = this.splitItemsByArea(items);

    const needsCocina = grouped.cocina.length > 0 && this.printers.isAreaEnabled('cocina');
    const needsBarra = grouped.barra.length > 0 && this.printers.isAreaEnabled('barra');

    // Si hay items pero ninguna impresora habilitada para esas areas, advertir y no marcar impreso
    if (items.length > 0 && !needsCocina && !needsBarra) {
      const msg = 'Pedido con items pero ambas impresoras destino estan deshabilitadas en .env';
      console.error(`[Impresion] Pedido #${numeroDisplay}: ${msg}`);
      this.queue.upsertJob(pedido.id, numeroDisplay, snapshot, { cocina: false, barra: false });
      this.queue.scheduleRetry(pedido.id, msg);
      return;
    }

    const job = this.queue.upsertJob(pedido.id, numeroDisplay, snapshot, {
      cocina: needsCocina,
      barra: needsBarra,
    });

    const areasToPrint: AreaPreparacion[] = ['cocina', 'barra'];
    let anyAreaFailed = false;
    let lastError = '';

    for (const area of areasToPrint) {
      const areaState = job.areas[area];
      if (!areaState.required || areaState.printed) {
        continue;
      }

      try {
        await this.printers.printAreaTicket(area, pedido, grouped[area]);
        this.queue.markAreaPrinted(pedido.id, area);
        console.log(
          `[Impresion OK] Pedido #${numeroDisplay} -> ${area.toUpperCase()} (${grouped[area].length} item/s)`
        );
      } catch (printErr) {
        anyAreaFailed = true;
        const msg = printErr instanceof Error ? printErr.message : String(printErr);
        lastError = msg;
        this.queue.markAreaFailed(pedido.id, area, msg);
        console.error(`[Impresion ERROR] Pedido #${numeroDisplay} (${area.toUpperCase()}): ${msg}`);
      }
    }

    if (anyAreaFailed) {
      const updated = this.queue.scheduleRetry(pedido.id, lastError);
      if (updated) {
        const waitSec = Math.max(1, Math.round((updated.nextRetryAt - Date.now()) / 1000));
        console.warn(
          `[Cola] Pedido #${numeroDisplay} reprogramado en JSON local (intento ${updated.attempts}, proximo en ${waitSec}s).`
        );
      }
      return;
    }

    // Todas las areas requeridas imprimieron exitosamente -> marcar awaitingAck y actualizar Supabase
    this.queue.markAwaitingAck(pedido.id);
    await this.tryAcknowledgeInSupabase(pedido.id, numeroDisplay);
  }

  private async tryAcknowledgeInSupabase(pedidoId: string, numeroDisplay: string): Promise<void> {
    try {
      await this.supabase.markOrderAsPrinted(pedidoId);
      this.queue.removeJob(pedidoId);
      console.log(`[Supabase OK] Pedido #${numeroDisplay} marcado con impreso=true e impreso_en=now().`);
    } catch (ackErr) {
      const msg = ackErr instanceof Error ? ackErr.message : String(ackErr);
      const updated = this.queue.scheduleRetry(pedidoId, msg);
      console.warn(
        `[Cola ACK] Pedido #${numeroDisplay} ya impreso pero sin internet para actualizar Supabase. Guardado en cola JSON (intento ${updated?.attempts ?? 1}): ${msg}`
      );
    }
  }

  private async processLocalQueue(): Promise<void> {
    if (this.isShuttingDown || this.isProcessingQueue) return;
    const dueJobs = this.queue.getDueJobs();
    if (dueJobs.length === 0) return;

    this.isProcessingQueue = true;
    try {
      for (const job of dueJobs) {
        if (this.isShuttingDown) break;
        if (this.inFlightOrders.has(job.pedidoId)) continue;

        if (job.awaitingAck) {
          this.inFlightOrders.add(job.pedidoId);
          try {
            await this.tryAcknowledgeInSupabase(job.pedidoId, job.numeroDisplay);
          } finally {
            this.inFlightOrders.delete(job.pedidoId);
          }
        } else {
          await this.handleOrder(job.pedidoId, job.snapshot?.pedido);
        }
      }
    } finally {
      this.isProcessingQueue = false;
    }
  }
}
