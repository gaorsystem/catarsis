# Agente de Impresión Térmica ESC/POS (`agente-impresion`)

Servicio en **Node.js + TypeScript** para imprimir comandas térmicas de **80 mm (48 caracteres por línea)** automáticamente desde **Supabase Realtime** hacia dos impresoras independientes (**Cocina** y **Barra**) por **Red (IP:9100)** o **USB**.

---

## Características principales

- **Escucha en tiempo real (`@supabase/supabase-js`)**: detecta `INSERT` y `UPDATE` en `pedidos` cuando `confirmado = true` e `impreso = false`.
- **Doble impresora por área (`area_preparacion`)**: separa automáticamente los ítems de `cocina` y `barra`. Si un pedido tiene platos y tragos, imprime cada ticket en su impresora correspondiente sin duplicar un área si la otra falla.
- **Formato ESC/POS 80 mm (48 columnas)**:
  - Nombre del local en cabecera.
  - **`MESA N`** o **`DELIVERY`** en **doble tamaño** (`2x` ancho y alto).
  - Número de pedido, fecha/hora y área (`COCINA` / `BARRA`).
  - Ítems con cantidad, opciones/modificadores y observaciones.
  - Observaciones generales del pedido y **datos de entrega** completos si es `DELIVERY`.
- **Resiliencia ante cortes de internet o impresora**:
  - Cola local atómica en JSON (`./data/cola-impresion.json`).
  - Reintentos automáticos con backoff exponencial.
  - Si un ticket ya se imprimió pero se cayó internet justo antes de actualizar Supabase, guarda el ACK pendiente en el JSON local para marcar `impreso = true` e `impreso_en = now()` al volver la conexión (evita impresiones duplicadas).
  - Reconexión automática de Realtime y sincronización de respaldo al recuperar internet.

---

## 1. Requisitos previos en Windows (10 / 11)

1. **Node.js LTS (v20 o v22)**:
   Descárgalo e instálalo desde [nodejs.org](https://nodejs.org/).
   Verifica en PowerShell o CMD:
   ```powershell
   node -v
   npm -v
   ```
2. **Base de datos Supabase**:
   Asegúrate de tener habilitado **Realtime** en la tabla `pedidos` (ver `supabase_schema_ejemplo.sql`) y de obtener tu `SUPABASE_URL` y `SERVICE_ROLE_KEY` (recomendada para que el agente pueda actualizar `impreso` e `impreso_en` sin restricciones de RLS).

---

## 2. Instalación del proyecto

Abre **PowerShell** o **CMD** en la carpeta `agente-impresion`:

```powershell
cd C:\ruta\a\agente-impresion

# 1. Instalar dependencias
npm install

# 2. Compilar TypeScript a JavaScript (genera la carpeta dist/)
npm run build

# 3. (Opcional) Probar el formato visual de 48 columnas en consola
npm run test:ticket
```

---

## 3. Configuración de `.env` (Red IP:9100 o USB)

Copia el archivo de ejemplo:

```powershell
copy .env.example .env
```

Edita `.env` con tus credenciales de Supabase y el tipo de conexión de tus impresoras.

### Opción A: Impresoras por Red Ethernet / Wi-Fi (`IP:9100`) — *Recomendado*

```env
COCINA_ENABLED=true
COCINA_MODE=network
COCINA_IP=192.168.1.100
COCINA_PORT=9100

BARRA_ENABLED=true
BARRA_MODE=network
BARRA_IP=192.168.1.101
BARRA_PORT=9100
```

> **Tip en Windows**: Asigna IP fija (reserva DHCP en el router) a cada impresora térmica para que nunca cambie de IP al reiniciar.

### Opción B: Impresoras por USB en Windows (sin compilar C++ nativo)

La forma más estable y rápida en Windows para imprimir por USB con `node-thermal-printer` sin necesitar Visual Studio Build Tools es **compartir la impresora en Windows** y usar la ruta UNC `\\localhost\NombreCompartido`:

1. Conecta la impresora USB e instala su driver oficial (Epson, Xprinter, 3nStar, Bixolon, etc.).
2. Ve a **Configuración → Bluetooth y dispositivos → Impresoras y escáneres**.
3. Selecciona la impresora → **Propiedades de impresora** → pestaña **Compartir**.
4. Marca **Compartir esta impresora** y ponle un nombre corto sin espacios, por ejemplo:
   - `ImpresoraCocina`
   - `ImpresoraBarra`
5. Configura `.env`:

```env
COCINA_ENABLED=true
COCINA_MODE=usb
COCINA_USB_INTERFACE=\\localhost\ImpresoraCocina

BARRA_ENABLED=true
BARRA_MODE=usb
BARRA_USB_INTERFACE=\\localhost\ImpresoraBarra
```

> **Alternativa USB por puerto serie virtual (COM)**: Si el driver de tu impresora crea un puerto `COM3` o `COM4` (ver en *Administrador de dispositivos → Puertos COM y LPT*), también puedes usar `COCINA_USB_INTERFACE=//./COM3`.

### Prueba sin impresora física (Modo Dry-Run)

Antes de conectar las ticketeras reales, puedes poner `PRINT_DRY_RUN=true` en `.env` y ejecutar `npm start`. Cada pedido confirmado imprimirá el ticket exacto de 48 caracteres en la consola y marcará `impreso=true` en Supabase. Recuerda volverlo a `false` en producción.

---

## 4. Ejecutar con PM2 en Windows

### Instalar PM2 globalmente

Abre PowerShell **como Administrador**:

```powershell
npm install -g pm2
```

### Iniciar el agente

Desde la carpeta `agente-impresion` (ya compilada con `npm run build`):

```powershell
pm2 start ecosystem.config.cjs
```

### Comandos útiles de monitoreo

```powershell
# Ver estado de procesos
pm2 status

# Ver logs en vivo (tickets, errores de red, cola JSON)
pm2 logs agente-impresion-catarsis

# Reiniciar después de editar el .env
pm2 restart agente-impresion-catarsis --update-env

# Detener
pm2 stop agente-impresion-catarsis
```

---

## 5. Autoarranque al encender Windows

Para que el agente arranque automáticamente si se corta la luz o se reinicia la PC de caja:

1. Instala `pm2-windows-startup` en PowerShell **como Administrador**:
   ```powershell
   npm install -g pm2-windows-startup
   pm2-startup install
   ```
2. Guarda la lista actual de procesos de PM2:
   ```powershell
   pm2 save
   ```
3. Reinicia Windows de prueba y ejecuta `pm2 status` para confirmar que `agente-impresion-catarsis` inició solo.

*(Alternativa sin paquetes extra: puedes crear una tarea en el **Programador de tareas de Windows** al iniciar sesión que ejecute `pm2 resurrect`.)*

---

## 6. Cola offline y recuperación ante fallos

- Si se cae internet o una impresora está apagada/sin papel, el pedido se persiste en `./data/cola-impresion.json`.
- El agente reintenta automáticamente con espera progresiva y verifica la conectividad periódicamente.
- Al volver internet, reconecta el canal Realtime, vacía la cola JSON local y sincroniza cualquier pedido confirmado que hubiera quedado pendiente en Supabase.
