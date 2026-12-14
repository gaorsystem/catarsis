import {
  createClient,
  REALTIME_SUBSCRIBE_STATES,
  RealtimeChannel,
  RealtimePostgresChangesPayload,
  SupabaseClient,
} from '@supabase/supabase-js';
import { AgentConfig, Pedido, PedidoCompleto, PedidoItem } from './types';

export type RealtimeStatus =
  | 'SUBSCRIBED'
  | 'TIMED_OUT'
  | 'CLOSED'
  | 'CHANNEL_ERROR';

export class SupabaseOrderService {
  private readonly client: SupabaseClient;
  private readonly config: AgentConfig;
  private channel: RealtimeChannel | null = null;

  constructor(config: AgentConfig) {
    this.config = config;
    this.client = createClient(config.supabaseUrl, config.supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
        heartbeatIntervalMs: 15000,
      },
    });
  }

  public async checkConnectivity(): Promise<boolean> {
    try {
      const { error } = await this.client
        .from(this.config.pedidosTable)
        .select('id', { head: true, count: 'exact' })
        .limit(1);
      return !error;
    } catch {
      return false;
    }
  }

  public async fetchPendingOrders(): Promise<Pedido[]> {
    const { data, error } = await this.client
      .from(this.config.pedidosTable)
      .select('*')
      .eq('confirmado', true)
      .eq('impreso', false)
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(`Error consultando pedidos pendientes: ${error.message}`);
    }

    return (data || []) as Pedido[];
  }

  public async fetchPedidoCompleto(pedidoId: string, knownPedido?: Pedido): Promise<PedidoCompleto> {
    let pedido = knownPedido;

    if (!pedido) {
      const { data, error } = await this.client
        .from(this.config.pedidosTable)
        .select('*')
        .eq('id', pedidoId)
        .single();

      if (error || !data) {
        throw new Error(
          `No se pudo obtener el pedido ${pedidoId}: ${error?.message || 'No encontrado'}`
        );
      }
      pedido = data as Pedido;
    }

    const { data: itemsData, error: itemsError } = await this.client
      .from(this.config.itemsTable)
      .select('*')
      .eq('pedido_id', pedidoId)
      .order('created_at', { ascending: true });

    if (itemsError) {
      throw new Error(
        `Error consultando items del pedido ${pedidoId}: ${itemsError.message}`
      );
    }

    return {
      pedido,
      items: (itemsData || []) as PedidoItem[],
    };
  }

  public async markOrderAsPrinted(pedidoId: string): Promise<void> {
    const nowIso = new Date().toISOString();
    const { error } = await this.client
      .from(this.config.pedidosTable)
      .update({
        impreso: true,
        impreso_en: nowIso,
      })
      .eq('id', pedidoId);

    if (error) {
      throw new Error(
        `No se pudo marcar impreso=true en pedido ${pedidoId}: ${error.message}`
      );
    }
  }

  public async subscribeToOrders(
    onEligibleOrder: (pedido: Pedido) => void,
    onStatusChange: (status: RealtimeStatus, err?: Error) => void
  ): Promise<void> {
    await this.unsubscribe();

    const channelName = `pedidos-impresion-${Date.now()}`;
    this.channel = this.client
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: this.config.pedidosTable,
        },
        (payload: RealtimePostgresChangesPayload<Pedido>) => {
          if (payload.eventType === 'DELETE') return;
          const record = payload.new as Pedido | undefined;
          if (!record || !record.id) return;

          if (record.confirmado === true && record.impreso === false) {
            onEligibleOrder(record);
          }
        }
      )
      .subscribe((status: REALTIME_SUBSCRIBE_STATES, err?: Error) => {
        if (
          status === 'SUBSCRIBED' ||
          status === 'TIMED_OUT' ||
          status === 'CLOSED' ||
          status === 'CHANNEL_ERROR'
        ) {
          onStatusChange(status, err);
        }
      });
  }

  public async unsubscribe(): Promise<void> {
    if (this.channel) {
      try {
        await this.client.removeChannel(this.channel);
      } catch {
        // Ignorar errores al limpiar canal antiguo
      }
      this.channel = null;
    }
  }
}
