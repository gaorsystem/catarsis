-- =============================================================================
-- ESQUEMA DE REFERENCIA PARA SUPABASE - AGENTE DE IMPRESION
-- =============================================================================

create table if not exists public.pedidos (
  id uuid primary key default gen_random_uuid(),
  numero_pedido integer generated always as identity,
  tipo text not null default 'mesa' check (tipo in ('mesa', 'delivery', 'para_llevar')),
  mesa_numero text,
  observaciones text,

  -- Datos de entrega (cuando tipo = 'delivery')
  cliente_nombre text,
  cliente_telefono text,
  direccion_entrega text,
  referencia_entrega text,
  metodo_pago text,
  datos_entrega jsonb,

  -- Estados de confirmacion e impresion
  confirmado boolean not null default false,
  confirmado_en timestamptz,
  impreso boolean not null default false,
  impreso_en timestamptz,

  created_at timestamptz not null default now()
);

create table if not exists public.pedido_items (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references public.pedidos(id) on delete cascade,
  nombre text not null,
  cantidad integer not null default 1 check (cantidad > 0),
  area_preparacion text not null default 'cocina' check (area_preparacion in ('cocina', 'barra')),
  opciones jsonb default '[]'::jsonb,
  observaciones text,
  precio_unitario numeric(10, 2),
  created_at timestamptz not null default now()
);

-- Indice para acelerar la consulta de pedidos pendientes de impresion
create index if not exists idx_pedidos_pendientes_impresion
  on public.pedidos (confirmado, impreso, created_at)
  where confirmado = true and impreso = false;

create index if not exists idx_pedido_items_pedido_id
  on public.pedido_items (pedido_id);

-- Habilitar Supabase Realtime en la tabla pedidos
alter publication supabase_realtime add table public.pedidos;

-- Opcional: si deseas que el servidor fuerce impreso_en = now() al marcar impreso=true
create or replace function public.set_impreso_timestamp()
returns trigger as $$
begin
  if new.impreso = true and (old.impreso is distinct from true) and new.impreso_en is null then
    new.impreso_en = now();
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_pedidos_impreso_en on public.pedidos;
create trigger trg_pedidos_impreso_en
  before update on public.pedidos
  for each row
  execute function public.set_impreso_timestamp();
