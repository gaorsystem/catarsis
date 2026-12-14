import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Minus,
  Moon,
  Plus,
  ShoppingBag,
  Sun,
  Trash2,
  UtensilsCrossed,
  Wine,
  X,
} from 'lucide-react';
import { EntranceGate, GalacticHelmetIcon } from './components/EntranceGate';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RootDashboard, RootLogEntry } from './components/RootDashboard';
import { RootLoginModal } from './components/RootLoginModal';
import { DEFAULT_INTRO_PHOTO } from './components/StarWarsIntro';
import {
  createSampleDemoOrders,
  DEFAULT_STAFF_PROFILES,
  PASTA_SALSAS,
  PASTA_TYPES,
  PastaSalsaOption,
  PROTEINAS_ADICIONALES,
  SimDatosEntrega,
  SimItemOpcion,
  SimPedido,
  SimPedidoItem,
  SimQueuedJob,
  StaffProfile,
  StaffRole,
  TRAGOS_CARTA,
  TRAGOS_DESTACADOS,
  TragoItem,
} from './ticketEngine';
import {
  checkOrderSubmissionCooldown,
  loadSalonSecurityConfig,
  markOrderSubmittedTimestamp,
  parseAndVerifyQrPayload,
  rotateSalonSeed,
  SalonSecurityConfig,
  sanitizeAndRecalculateOrderItems,
  saveSalonSecurityConfig,
} from './utils/tableSecurity';

const HERO_IMAGE = '/src/assets/images/hero_catarsis_bistro_1797275062383.jpg';
const CATARSIS_NIGHT_IMAGE = '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.59.55_AM_f3ad85bd.jpeg';
const STORAGE_ORDERS_KEY = 'catarsis_orders_v1';
const STORAGE_SEQ_KEY = 'catarsis_order_seq_v1';
const STORAGE_PROFILES_KEY = 'catarsis_profiles_v1';
const STORAGE_THEME_KEY = 'catarsis_theme_v1';
const STORAGE_INTRO_PHOTO_KEY = 'catarsis_intro_photo_v1';

export default function App() {
  // Tema Claro / Oscuro
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Flujo principal: Intro cinematografica + selector Salon/Delivery -> Carta visual
  const [hasSelectedMode, setHasSelectedMode] = useState(false);
  const [securityConfig, setSecurityConfig] = useState<SalonSecurityConfig>(() =>
    loadSalonSecurityConfig()
  );
  const [qrErrorBanner, setQrErrorBanner] = useState<string | null>(null);
  const [introPhotoSrc, setIntroPhotoSrc] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_INTRO_PHOTO_KEY);
      if (!saved || saved.includes('WhatsApp_Image_2026-12-12_at_10.59.55_AM_f3ad85bd')) {
        return DEFAULT_INTRO_PHOTO;
      }
      return saved;
    } catch {
      return DEFAULT_INTRO_PHOTO;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_INTRO_PHOTO_KEY, introPhotoSrc);
    } catch {
      // ignore storage quota errors
    }
  }, [introPhotoSrc]);

  // Perfiles creados y administrados por Root
  const [staffProfiles, setStaffProfiles] = useState<StaffProfile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROFILES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as StaffProfile[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_STAFF_PROFILES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(staffProfiles));
    } catch {
      // ignore
    }
  }, [staffProfiles]);

  // Sesion del perfil activo (oculta al publico, activada solo por 3 clics en el logo + PIN 4 digitos)
  const [activeProfile, setActiveProfile] = useState<StaffProfile | null>(null);
  const [showStaffDashboard, setShowStaffDashboard] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);

  // Contador secreto de 3 clics en el logo
  const logoClickCountRef = useRef(0);
  const logoClickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSecretLogoClick = useCallback(() => {
    logoClickCountRef.current += 1;
    if (logoClickTimerRef.current) {
      clearTimeout(logoClickTimerRef.current);
    }
    if (logoClickCountRef.current >= 3) {
      logoClickCountRef.current = 0;
      if (activeProfile) {
        setShowStaffDashboard(true);
      } else {
        setPinModalOpen(true);
      }
      return;
    }
    logoClickTimerRef.current = setTimeout(() => {
      logoClickCountRef.current = 0;
    }, 1500);
  }, [activeProfile]);

  // Modalidad del cliente
  const [servicioTipo, setServicioTipo] = useState<'mesa' | 'delivery'>('mesa');
  const [mesaNumero, setMesaNumero] = useState('5');
  const [datosEntrega, setDatosEntrega] = useState<SimDatosEntrega>({
    nombre: '',
    telefono: '',
    direccion: '',
    referencia: '',
    metodo_pago: 'Yape / Plin',
  });
  const [observacionesPedido, setObservacionesPedido] = useState('');
  const [cartItems, setCartItems] = useState<SimPedidoItem[]>([
    {
      id: 'seed-1',
      nombre: 'Fettuccini a la Huancaína',
      cantidad: 1,
      precioUnitario: 33,
      area_preparacion: 'cocina',
      opciones: [
        { grupo: 'Pasta', valor: 'Fettuccini' },
        { grupo: 'Proteína', valor: 'Lomo Saltado (+S/ 8)' },
      ],
      observaciones: '',
    },
    {
      id: 'seed-2',
      nombre: 'Pisco Sour',
      cantidad: 2,
      precioUnitario: 25,
      area_preparacion: 'barra',
      opciones: [{ grupo: 'Preparación', valor: 'Clásico peruano' }],
      observaciones: '',
    },
  ]);

  // Modales y feedback UI
  const [cartOpen, setCartOpen] = useState(false);
  const [customizingPasta, setCustomizingPasta] = useState<PastaSalsaOption | null>(null);
  const [selectedPastaType, setSelectedPastaType] = useState<(typeof PASTA_TYPES)[number]>('Fettuccini');
  const [selectedProteinaId, setSelectedProteinaId] = useState<string>('ninguna');
  const [pastaObs, setPastaObs] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [successOrder, setSuccessOrder] = useState<SimPedido | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Pedidos compartidos entre Cliente -> Cocina -> Mozo -> Caja -> Agente Impresion
  const [orderSeq, setOrderSeq] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SEQ_KEY);
      return saved ? Number(saved) || 1048 : 1048;
    } catch {
      return 1048;
    }
  });

  const [allOrders, setAllOrders] = useState<SimPedido[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ORDERS_KEY);
      const seededFlag = localStorage.getItem('catarsis_demo_orders_seeded_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as SimPedido[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      if (!seededFlag) {
        localStorage.setItem('catarsis_demo_orders_seeded_v1', '1');
        return createSampleDemoOrders();
      }
      return [];
    } catch {
      return createSampleDemoOrders();
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(allOrders));
    } catch {
      // ignore
    }
  }, [allOrders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SEQ_KEY, String(orderSeq));
    } catch {
      // ignore
    }
  }, [orderSeq]);

  // Estado interno del agente de impresion (solo visible en Panel Root)
  const [localNombre, setLocalNombre] = useState('CATARSIS RESTO - BAR');
  const [internetOnline, setInternetOnline] = useState(true);
  const [cocinaOnline, setCocinaOnline] = useState(true);
  const [barraOnline, setBarraOnline] = useState(true);
  const [queueJobs, setQueueJobs] = useState<Record<string, SimQueuedJob>>({});
  const [rootLogs, setRootLogs] = useState<RootLogEntry[]>([
    {
      id: 'init-log',
      timestamp: new Date().toLocaleTimeString(),
      level: 'ok',
      message: '[Realtime] Agente conectado a pedidos (confirmado=true, impreso=false).',
    },
  ]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  // Verifica automaticamente si el cliente entro escaneando un QR de mesa (?mesa=X&token=...)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.search) return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('mesa')) return;

    const check = parseAndVerifyQrPayload(window.location.href, securityConfig.venueSeed);
    if (check.valid && check.mesaNumero) {
      setServicioTipo('mesa');
      setMesaNumero(check.mesaNumero);
      setHasSelectedMode(true);
      setQrErrorBanner(null);
      showToast(`Mesa ${check.mesaNumero} verificada por código QR`);
    } else if (check.reason) {
      setQrErrorBanner(check.reason);
    }

    try {
      window.history.replaceState({}, '', window.location.pathname);
    } catch {
      // ignore
    }
  }, [securityConfig.venueSeed, showToast]);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const appendRootLog = useCallback((level: RootLogEntry['level'], message: string) => {
    setRootLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toLocaleTimeString(),
        level,
        message,
      },
      ...prev.slice(0, 49),
    ]);
  }, []);

  const processPrintJob = useCallback(
    (job: SimQueuedJob): SimQueuedJob | null => {
      const next: SimQueuedJob = {
        ...job,
        areas: {
          cocina: { ...job.areas.cocina },
          barra: { ...job.areas.barra },
        },
        pedido: { ...job.pedido },
      };

      if (!next.awaitingAck) {
        let failed = false;
        let lastErr = '';

        if (next.areas.cocina.required && !next.areas.cocina.printed) {
          if (cocinaOnline) {
            next.areas.cocina.printed = true;
            next.areas.cocina.lastError = undefined;
            appendRootLog('ok', `[Impresión OK] Pedido #${next.numeroDisplay} -> COCINA`);
          } else {
            failed = true;
            lastErr = 'Impresora COCINA sin respuesta';
            next.areas.cocina.lastError = lastErr;
            appendRootLog('error', `[Impresión ERROR] Pedido #${next.numeroDisplay} (COCINA): ${lastErr}`);
          }
        }

        if (next.areas.barra.required && !next.areas.barra.printed) {
          if (barraOnline) {
            next.areas.barra.printed = true;
            next.areas.barra.lastError = undefined;
            appendRootLog('ok', `[Impresión OK] Pedido #${next.numeroDisplay} -> BARRA`);
          } else {
            failed = true;
            lastErr = 'Impresora BARRA sin respuesta';
            next.areas.barra.lastError = lastErr;
            appendRootLog('error', `[Impresión ERROR] Pedido #${next.numeroDisplay} (BARRA): ${lastErr}`);
          }
        }

        if (failed) {
          next.attempts += 1;
          next.lastError = lastErr;
          appendRootLog('warn', `[Cola JSON] Pedido #${next.numeroDisplay} guardado para reintento.`);
          return next;
        }
        next.awaitingAck = true;
      }

      if (next.awaitingAck) {
        if (!internetOnline) {
          next.attempts += 1;
          next.lastError = 'Sin internet para marcar impreso=true en Supabase';
          appendRootLog('warn', `[Cola ACK] Pedido #${next.numeroDisplay} impreso; esperando internet.`);
          return next;
        }

        const nowIso = new Date().toISOString();
        setAllOrders((prev) =>
          prev.map((ord) =>
            ord.id === next.pedidoId ? { ...ord, impreso: true, impreso_en: nowIso } : ord
          )
        );
        appendRootLog('ok', `[Supabase OK] Pedido #${next.numeroDisplay} marcado impreso=true, impreso_en=now().`);
        return null;
      }

      return next;
    },
    [appendRootLog, barraOnline, cocinaOnline, internetOnline]
  );

  const flushQueue = useCallback(() => {
    setQueueJobs((prev) => {
      const entries = Object.entries(prev);
      if (entries.length === 0) return prev;
      const remainingMap: Record<string, SimQueuedJob> = {};
      for (const [id, job] of entries) {
        const res = processPrintJob(job);
        if (res) remainingMap[id] = res;
      }
      return remainingMap;
    });
  }, [processPrintJob]);

  useEffect(() => {
    if (Object.keys(queueJobs).length === 0) return;
    const interval = setInterval(flushQueue, 4000);
    return () => clearInterval(interval);
  }, [queueJobs, flushQueue]);

  useEffect(() => {
    if (internetOnline && Object.keys(queueJobs).length > 0) {
      flushQueue();
    }
  }, [internetOnline, cocinaOnline, barraOnline, flushQueue, queueJobs]);

  const cartTotalCount = useMemo(
    () => cartItems.reduce((acc, item) => acc + item.cantidad, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () => cartItems.reduce((acc, item) => acc + item.cantidad * item.precioUnitario, 0),
    [cartItems]
  );

  const openPastaCustomizer = (salsa: PastaSalsaOption) => {
    setCustomizingPasta(salsa);
    setSelectedPastaType('Fettuccini');
    setSelectedProteinaId('ninguna');
    setPastaObs('');
  };

  const handleConfirmPasta = () => {
    if (!customizingPasta) return;
    const proteina =
      PROTEINAS_ADICIONALES.find((p) => p.id === selectedProteinaId) || PROTEINAS_ADICIONALES[0];
    const unitPrice = customizingPasta.precio + proteina.precioExtra;
    const salsaShort = customizingPasta.nombre.replace('Pasta ', '');

    const opciones: SimItemOpcion[] = [{ grupo: 'Pasta', valor: selectedPastaType }];
    if (proteina.precioExtra > 0) {
      opciones.push({ grupo: 'Proteína', valor: `${proteina.nombre} (+S/ ${proteina.precioExtra})` });
    }

    const newItem: SimPedidoItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      nombre: `${selectedPastaType} ${salsaShort}`,
      cantidad: 1,
      precioUnitario: unitPrice,
      area_preparacion: 'cocina',
      opciones,
      observaciones: pastaObs.trim(),
    };

    setCartItems((prev) => [...prev, newItem]);
    setCustomizingPasta(null);
    showToast(`${newItem.nombre} agregado a tu pedido`);
  };

  const handleAddTrago = (trago: TragoItem) => {
    setCartItems((prev) => {
      const existing = prev.find(
        (i) => i.area_preparacion === 'barra' && i.nombre === trago.nombre && !i.observaciones
      );
      if (existing) {
        return prev.map((i) =>
          i.id === existing.id ? { ...i, cantidad: i.cantidad + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: `trago-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          nombre: trago.nombre,
          cantidad: 1,
          precioUnitario: trago.precio,
          area_preparacion: 'barra',
          opciones: [{ grupo: 'Barra', valor: trago.descripcion }],
          observaciones: '',
        },
      ];
    });
    showToast(`${trago.nombre} agregado a tu pedido`);
  };

  const updateCartQty = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((it) => (it.id === id ? { ...it, cantidad: Math.max(0, it.cantidad + delta) } : it))
        .filter((it) => it.cantidad > 0)
    );
  };

  const removeCartItem = (id: string) => {
    setCartItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleConfirmCustomerOrder = () => {
    if (cartItems.length === 0) {
      setCheckoutError('Agrega al menos un plato o trago antes de confirmar.');
      return;
    }

    // Antispam: evita duplicados o rafagas de pedidos falsos desde un mismo movil (el personal staff no tiene cooldown)
    if (!activeProfile) {
      const cooldown = checkOrderSubmissionCooldown(securityConfig.cooldownSeconds);
      if (!cooldown.allowed) {
        setCheckoutError(
          `Por seguridad antispam, espera ${cooldown.waitSeconds}s antes de enviar otro pedido.`
        );
        return;
      }
    }

    if (servicioTipo === 'delivery') {
      if (!datosEntrega.nombre.trim() || !datosEntrega.telefono.trim() || !datosEntrega.direccion.trim()) {
        setCheckoutError('Para Delivery es obligatorio ingresar tu nombre, teléfono y dirección de entrega.');
        return;
      }
    }

    const { items: verifiedItems, total: verifiedTotal } = sanitizeAndRecalculateOrderItems(cartItems);
    if (verifiedItems.length === 0) {
      setCheckoutError('Los ítems del pedido no son válidos.');
      return;
    }

    setCheckoutError(null);
    const num = orderSeq;
    setOrderSeq((n) => n + 1);

    const pedido: SimPedido = {
      id: `ord-${num}-${Date.now()}`,
      numero_pedido: num,
      tipo: servicioTipo,
      mesa_numero: servicioTipo === 'mesa' ? mesaNumero : '',
      observaciones: observacionesPedido.trim(),
      confirmado: true,
      impreso: false,
      impreso_en: null,
      created_at: new Date().toISOString(),
      datos_entrega: { ...datosEntrega },
      items: verifiedItems,
      total: verifiedTotal,
      estadoCocina: 'pendiente',
      estadoMozo: 'esperando',
      estadoCaja: 'pendiente',
    };

    if (!activeProfile) {
      markOrderSubmittedTimestamp();
    }

    setAllOrders((prev) => [pedido, ...prev]);

    const hasCocina = pedido.items.some((i) => i.area_preparacion === 'cocina');
    const hasBarra = pedido.items.some((i) => i.area_preparacion === 'barra');
    const tipoBanner = pedido.tipo === 'delivery' ? 'DELIVERY' : `MESA ${pedido.mesa_numero || '1'}`;

    const job: SimQueuedJob = {
      pedidoId: pedido.id,
      numeroDisplay: String(pedido.numero_pedido),
      tipoBanner,
      createdAt: pedido.created_at,
      attempts: 0,
      lastError: null,
      awaitingAck: false,
      areas: {
        cocina: { required: hasCocina, printed: false },
        barra: { required: hasBarra, printed: false },
      },
      pedido,
    };

    if (!internetOnline) {
      job.attempts = 1;
      job.lastError = 'Sin internet al confirmar (retenido en cola JSON)';
      setQueueJobs((prev) => ({ ...prev, [job.pedidoId]: job }));
      appendRootLog('warn', `[Offline] Pedido #${num} (${tipoBanner}) guardado en cola-impresion.json.`);
    } else {
      appendRootLog('info', `[Realtime] Pedido #${num} (${tipoBanner}) enviado a Cocina, Mozo y Caja.`);
      const remaining = processPrintJob(job);
      if (remaining) {
        setQueueJobs((prev) => ({ ...prev, [remaining.pedidoId]: remaining }));
      }
    }

    setCartOpen(false);
    setSuccessOrder(pedido);
    setCartItems([]);
    setObservacionesPedido('');
  };

  // Gestion de perfiles creada exclusivamente por Root
  const handleCreateProfile = (nombre: string, rol: StaffRole, pin: string): string | null => {
    if (staffProfiles.some((p) => p.pin === pin)) {
      return `El PIN ${pin} ya está asignado a otro perfil.`;
    }
    const created: StaffProfile = {
      id: `prof-${Date.now()}`,
      nombre,
      rol,
      pin,
      activo: true,
      createdAt: new Date().toISOString(),
    };
    setStaffProfiles((prev) => [...prev, created]);
    return null;
  };

  const handleToggleProfileActive = (id: string) => {
    const activeRoots = staffProfiles.filter((p) => p.rol === 'root' && p.activo);
    const target = staffProfiles.find((p) => p.id === id);
    if (target?.rol === 'root' && target.activo && activeRoots.length <= 1) {
      return;
    }
    setStaffProfiles((prev) =>
      prev.map((p) => (p.id === id ? { ...p, activo: !p.activo } : p))
    );
  };

  const handleDeleteProfile = (id: string) => {
    const roots = staffProfiles.filter((p) => p.rol === 'root');
    const target = staffProfiles.find((p) => p.id === id);
    if (target?.rol === 'root' && roots.length <= 1) {
      return;
    }
    setStaffProfiles((prev) => prev.filter((p) => p.id !== id));
  };

  const handleReprintTicket = (orderId: string) => {
    const target = allOrders.find((o) => o.id === orderId);
    if (!target) return;
    const nowIso = new Date().toISOString();
    setAllOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, impreso: true, impreso_en: nowIso } : o))
    );
    appendRootLog('ok', `[Reimpresión 80mm] Pedido #${target.numero_pedido} enviado a impresora térmica.`);
    showToast(`Ticket #${target.numero_pedido} enviado a impresora térmica 80mm.`);
  };

  const handleMarkMozoDelivered = (orderId: string) => {
    setAllOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, estadoMozo: 'entregado' } : o))
    );
    showToast('Pedido marcado como servido en mesa.');
  };

  const handleTakeOrderForTable = (mesaNum: string) => {
    setServicioTipo('mesa');
    setMesaNumero(mesaNum);
    setHasSelectedMode(true);
    setShowStaffDashboard(false);
  };

  const handleCheckoutOrder = (
    orderId: string,
    payment: { metodoPagoCobro: string; montoRecibido: number; vuelto: number }
  ) => {
    const nowIso = new Date().toISOString();
    setAllOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              estadoCaja: 'cobrado',
              metodoPagoCobro: payment.metodoPagoCobro,
              montoRecibido: payment.montoRecibido,
              vuelto: payment.vuelto,
              cobradoEn: nowIso,
            }
          : o
      )
    );
    appendRootLog('ok', `[Caja POS] Cobro registrado (${payment.metodoPagoCobro}) para orden ${orderId}.`);
  };

  const handleReopenOrder = (orderId: string) => {
    setAllOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              estadoCaja: 'pendiente',
              metodoPagoCobro: undefined,
              montoRecibido: undefined,
              vuelto: undefined,
              cobradoEn: undefined,
            }
          : o
      )
    );
  };

  // Vista protegida Cocina / Mozo / Caja / Root (oculta al cliente)
  if (activeProfile && showStaffDashboard) {
    return (
      <>
        <RootDashboard
          profile={activeProfile}
          theme={theme}
          onToggleTheme={toggleTheme}
          profiles={staffProfiles}
          onCreateProfile={handleCreateProfile}
          onToggleProfileActive={handleToggleProfileActive}
          onDeleteProfile={handleDeleteProfile}
          localNombre={localNombre}
          onLocalNombreChange={setLocalNombre}
          introPhotoSrc={introPhotoSrc}
          onIntroPhotoChange={setIntroPhotoSrc}
          internetOnline={internetOnline}
          onToggleInternet={() => setInternetOnline((v) => !v)}
          cocinaOnline={cocinaOnline}
          onToggleCocina={() => setCocinaOnline((v) => !v)}
          barraOnline={barraOnline}
          onToggleBarra={() => setBarraOnline((v) => !v)}
          orders={allOrders}
          queueJobs={queueJobs}
          logs={rootLogs}
          onFlushQueue={flushQueue}
          onReprintTicket={handleReprintTicket}
          onMarkMozoDelivered={handleMarkMozoDelivered}
          onTakeOrderForTable={handleTakeOrderForTable}
          onCheckoutOrder={handleCheckoutOrder}
          onReopenOrder={handleReopenOrder}
          onLoadSampleOrders={() => {
            setAllOrders(createSampleDemoOrders());
            showToast('Pedidos de ejemplo cargados en Cocina, Mozo y Caja.');
          }}
          securityConfig={securityConfig}
          onUpdateSecurityConfig={(next) => {
            saveSalonSecurityConfig(next);
            setSecurityConfig(next);
          }}
          onRotateSecuritySeed={() => {
            const rotated = rotateSalonSeed(securityConfig);
            setSecurityConfig(rotated);
            showToast('Códigos QR y pines de mesa rotados.');
          }}
          onBackToStorefront={() => setShowStaffDashboard(false)}
          onLogout={() => {
            setActiveProfile(null);
            setShowStaffDashboard(false);
          }}
        />
        <OfflineIndicator />
      </>
    );
  }

  // Entrada cinematografica con intro + selector Salon/Delivery
  if (!hasSelectedMode) {
    return (
      <>
        <EntranceGate
          theme={theme}
          onToggleTheme={toggleTheme}
          introPhotoSrc={introPhotoSrc}
          showIntroInitially={true}
          securityConfig={securityConfig}
          qrErrorBanner={qrErrorBanner}
          onDismissQrError={() => setQrErrorBanner(null)}
          onSelectSalonTable={(mesa) => {
            setServicioTipo('mesa');
            setMesaNumero(mesa);
            setQrErrorBanner(null);
            setHasSelectedMode(true);
          }}
          onSelectDelivery={() => {
            setServicioTipo('delivery');
            setQrErrorBanner(null);
            setHasSelectedMode(true);
          }}
          onLogoClick={handleSecretLogoClick}
        />
        <OfflineIndicator />
        <RootLoginModal
          open={pinModalOpen}
          profiles={staffProfiles}
          onClose={() => setPinModalOpen(false)}
          onAuthenticated={(profile) => {
            setActiveProfile(profile);
            setPinModalOpen(false);
            setShowStaffDashboard(true);
          }}
        />
      </>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-[#F4F6FA] dark:bg-[#04050A] text-[#090C15] dark:text-[#F8F5EE] flex flex-col transition-colors duration-200 pb-16 md:pb-0">
      {/* Barra superior exclusiva solo cuando un perfil autenticado esta probando la carta */}
      {activeProfile && (
        <div className="bg-[#090C15] text-[#F8F5EE] px-4 sm:px-6 py-2 text-xs flex flex-wrap items-center justify-between gap-2 border-b border-[#4BD5EE]/20">
          <span className="truncate">
            Sesión: {activeProfile.nombre} ({activeProfile.rol.toUpperCase()})
          </span>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowStaffDashboard(true)}
              className="font-semibold text-[#FFE81F] hover:underline whitespace-nowrap shrink-0"
            >
              Volver a mi Panel
            </button>
            <button
              type="button"
              onClick={() => setActiveProfile(null)}
              className="text-white/70 hover:text-white whitespace-nowrap shrink-0"
            >
              Salir
            </button>
          </div>
        </div>
      )}

      {/* Top Bar Contract: compacto en movil (48px) para respetar limite de sticky chrome */}
      <header className="sticky top-0 z-30 h-12 sm:h-auto bg-white/95 dark:bg-[#090C15]/95 backdrop-blur-md text-[#090C15] dark:text-[#F8F5EE] border-b border-[#090C15]/10 dark:border-[#4BD5EE]/15 px-4 sm:px-6 sm:py-3.5 flex items-center transition-colors duration-200">
        <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-3 sm:gap-8">
          <button
            type="button"
            onClick={handleSecretLogoClick}
            className="flex items-center gap-2 font-display text-xl sm:text-2xl font-bold tracking-[0.12em] text-[#090C15] dark:text-[#FFE81F] whitespace-nowrap shrink-0 focus:outline-none select-none min-h-[40px]"
          >
            <GalacticHelmetIcon className="w-5 h-5 sm:w-6 sm:h-6 text-[#9A7400] dark:text-[#FFE81F]" />
            <span>Catarsis</span>
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A5568] dark:text-[#D1D9E6]">
            <a href="#pastas" className="hover:text-[#0284C7] dark:hover:text-[#FFE81F] transition-colors whitespace-nowrap shrink-0">
              Pastas
            </a>
            <a href="#tragos" className="hover:text-[#0284C7] dark:hover:text-[#FFE81F] transition-colors whitespace-nowrap shrink-0">
              Tragos
            </a>
            <a href="#ambiente" className="hover:text-[#0284C7] dark:hover:text-[#FFE81F] transition-colors whitespace-nowrap shrink-0">
              Ambiente
            </a>
            <button
              type="button"
              onClick={() => setHasSelectedMode(false)}
              className="hover:text-[#0284C7] dark:hover:text-[#4BD5EE] transition-colors whitespace-nowrap shrink-0"
            >
              {servicioTipo === 'mesa' ? `Mesa ${mesaNumero}` : 'Delivery'}
            </button>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-md border border-[#090C15]/15 dark:border-white/15 bg-white dark:bg-[#0E1320] text-[#090C15] dark:text-[#F8F5EE] hover:bg-[#EAEFF7] dark:hover:bg-[#151C2F] transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#FFE81F]" /> : <Moon className="w-4 h-4 text-[#0284C7]" />}
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 sm:px-4 py-1.5 text-xs font-semibold tracking-wide bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A] rounded-md hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 tabular-nums"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ver Pedido ({cartTotalCount})</span>
              <span className="sm:hidden">({cartTotalCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Editorial Visual (coordinado con Intro Star Wars: #04050A, #FFE81F, #4BD5EE) */}
      <section
        id="inicio"
        className="relative bg-[#EAEFF7] dark:bg-[#090C15] text-[#090C15] dark:text-[#F8F5EE] overflow-hidden border-b border-[#090C15]/10 dark:border-[#4BD5EE]/15 transition-colors duration-200"
      >
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-14 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-center">
          <div className="lg:col-span-6 space-y-4 sm:space-y-6 z-10">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs uppercase tracking-[0.18em] text-[#0284C7] dark:text-[#4BD5EE] font-semibold">
              <span>{servicioTipo === 'mesa' ? `En Salón · Mesa ${mesaNumero}` : 'Pedido Delivery'}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setHasSelectedMode(false)}
                className="underline underline-offset-4 hover:text-[#090C15] dark:hover:text-[#FFE81F] min-h-[32px]"
              >
                Cambiar
              </button>
            </div>

            <h1 className="font-display text-[clamp(2rem,8vw,3.25rem)] font-semibold leading-[1.08] tracking-tight text-[#090C15] dark:text-[#FFE81F] [text-wrap:balance]">
              El sabor que siempre se antoja
            </h1>
            <p className="text-sm sm:text-base text-[#4A5568] dark:text-[#D1D9E6] leading-relaxed max-w-xl">
              {servicioTipo === 'mesa'
                ? `Estás ordenando para la Mesa ${mesaNumero}. Elige tus pastas artesanales y tragos de autor; tu pedido llega al instante a cocina y barra.`
                : 'Estás ordenando por Delivery. Elige tus pastas y cocteles favoritos y al confirmar ingresa tu nombre, teléfono y dirección de entrega.'}
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <a
                href="#pastas"
                className="min-h-[44px] px-5 py-3 text-sm font-semibold text-center bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A] rounded-md hover:opacity-95 transition-opacity whitespace-nowrap"
              >
                Explorar Festival de Pastas
              </a>
              <a
                href="#tragos"
                className="min-h-[44px] px-5 py-3 text-sm font-medium text-center border border-[#090C15]/25 dark:border-[#4BD5EE]/40 text-[#090C15] dark:text-[#4BD5EE] rounded-md hover:bg-[#090C15]/5 dark:hover:bg-[#4BD5EE]/10 transition-colors whitespace-nowrap"
              >
                Ver Carta de Tragos
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] lg:aspect-[16/11] rounded-xl overflow-hidden border border-[#090C15]/15 dark:border-[#4BD5EE]/25 shadow-2xl bg-[#090C15]">
              <img
                src={HERO_IMAGE}
                alt="Mesa servida en Catarsis Resto Bar con pasta artesanal y cocteles"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#04050A]/85 via-[#04050A]/20 to-transparent flex items-end p-6">
                <div className="text-sm text-[#F8F5EE]">
                  <p className="font-display text-xl font-semibold text-[#FFE81F]">
                    Festival de Pastas & Coctelería
                  </p>
                  <p className="text-xs text-[#4BD5EE] mt-1">
                    {servicioTipo === 'mesa' ? `Atención directa a Mesa ${mesaNumero}` : 'Despacho rápido a domicilio'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seccion 1: Festival de Pastas */}
      <section id="pastas" className="py-12 sm:py-16 md:py-20 px-4 sm:px-6 bg-[#F4F6FA] dark:bg-[#04050A] transition-colors duration-200">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#090C15]/12 dark:border-[#4BD5EE]/15 pb-6">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-[#0284C7] dark:text-[#4BD5EE] font-semibold">
                Cocina Artesanal
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#090C15] dark:text-[#FFE81F]">
                Festival de Pastas
              </h2>
            </div>
            <p className="text-sm text-[#4A5568] dark:text-[#A9B4C7] max-w-md">
              Elige tu pasta favorita — Espagueti, Fettuccini o Penne — combínala con cualquiera de nuestras salsas y
              suma tu proteína preferida.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PASTA_SALSAS.map((salsa) => (
              <article
                key={salsa.id}
                className="group bg-white dark:bg-[#0E1320] border border-[#090C15]/10 dark:border-white/10 hover:dark:border-[#4BD5EE]/35 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="aspect-[4/3] bg-[#EAEFF7] dark:bg-[#090C15] overflow-hidden relative">
                  {salsa.imagen ? (
                    <img
                      src={salsa.imagen}
                      alt={salsa.nombre}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-[#4A5568] dark:text-[#A9B4C7] bg-[#EAEFF7] dark:bg-[#090C15]">
                      <UtensilsCrossed className="w-10 h-10 text-[#9A7400] dark:text-[#FFE81F] mb-2" strokeWidth={1.5} />
                      <span className="font-display text-lg font-semibold text-[#090C15] dark:text-[#F8F5EE]">
                        Salsa Boloñesa
                      </span>
                      <span className="text-xs text-[#64748B] dark:text-[#8E9BB0] mt-0.5">
                        Receta italiana lenta
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold">{salsa.nombre}</h3>
                      <span className="text-sm font-semibold text-[#9A7400] dark:text-[#FFE81F] tabular-nums shrink-0">
                        S/ {salsa.precio}
                      </span>
                    </div>
                    <p className="text-xs text-[#4A5568] dark:text-[#A9B4C7] leading-relaxed">
                      {salsa.descripcion}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openPastaCustomizer(salsa)}
                    className="w-full py-2.5 px-4 text-xs font-semibold bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A] rounded-md hover:opacity-95 transition-opacity"
                  >
                    Personalizar y Agregar
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="bg-[#EAEFF7] dark:bg-[#0E1320] border border-[#090C15]/10 dark:border-[#4BD5EE]/20 rounded-xl p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-semibold">Proteínas Adicionales</h3>
                <p className="text-xs text-[#4A5568] dark:text-[#A9B4C7] mt-0.5">
                  Disponibles al personalizar cualquier plato de pasta.
                </p>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {PROTEINAS_ADICIONALES.filter((p) => p.precioExtra > 0).map((prot) => (
                  <div key={prot.id} className="flex items-center gap-2">
                    <span className="font-medium">{prot.nombre}</span>
                    <span className="text-[#9A7400] dark:text-[#FFE81F] font-semibold tabular-nums">
                      +S/ {prot.precioExtra}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seccion 2: Carta de Tragos */}
      <section
        id="tragos"
        className="py-12 sm:py-16 md:py-20 px-4 sm:px-6 bg-[#EAEFF7] dark:bg-[#090C15] text-[#090C15] dark:text-[#F8F5EE] transition-colors duration-200"
      >
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#090C15]/12 dark:border-[#4BD5EE]/15 pb-6">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-[#0284C7] dark:text-[#4BD5EE] font-semibold">
                Barra & Coctelería
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#090C15] dark:text-[#FFE81F]">
                Buenos Tragos, Mejores Momentos
              </h2>
            </div>
            <p className="text-sm text-[#4A5568] dark:text-[#D1D9E6] max-w-md">
              Clásicos peruanos, spritz refrescantes y cocteles signature preparados al instante en nuestra barra.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TRAGOS_DESTACADOS.map((trago) => (
              <article
                key={trago.id}
                className="bg-white dark:bg-[#0E1320] border border-[#090C15]/10 dark:border-white/10 hover:dark:border-[#4BD5EE]/35 rounded-xl overflow-hidden flex flex-col transition-colors"
              >
                <div className="aspect-[4/3] bg-[#EAEFF7] dark:bg-[#04050A] overflow-hidden">
                  {trago.imagen ? (
                    <img
                      src={trago.imagen}
                      alt={trago.nombre}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Wine className="w-10 h-10 text-[#4BD5EE]" />
                    </div>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-xl font-semibold">{trago.nombre}</h3>
                      <span className="text-sm font-semibold text-[#9A7400] dark:text-[#FFE81F] tabular-nums">
                        S/ {trago.precio}
                      </span>
                    </div>
                    <p className="text-xs text-[#4A5568] dark:text-[#A9B4C7] leading-relaxed">
                      {trago.descripcion}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddTrago(trago)}
                    className="w-full py-2.5 px-4 text-xs font-semibold bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A] rounded-md hover:opacity-95 transition-opacity inline-flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Agregar a mi pedido
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="bg-white dark:bg-[#0E1320] border border-[#090C15]/10 dark:border-white/10 rounded-xl p-6 md:p-8">
            <h3 className="font-display text-2xl font-semibold mb-6">Carta Completa de Barra</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3">
              {TRAGOS_CARTA.map((trago) => (
                <div
                  key={trago.id}
                  className="flex items-center justify-between gap-4 py-2.5 border-b border-[#090C15]/10 dark:border-white/10"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{trago.nombre}</p>
                    <p className="text-xs text-[#64748B] dark:text-[#8E9BB0] truncate">{trago.descripcion}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-semibold text-[#9A7400] dark:text-[#FFE81F] tabular-nums">
                      S/ {trago.precio}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddTrago(trago)}
                      className="px-2.5 py-1 text-xs font-medium bg-[#EAEFF7] dark:bg-white/10 hover:bg-[#090C15] hover:text-[#FFE81F] dark:hover:bg-[#FFE81F] dark:hover:text-[#04050A] rounded transition-colors whitespace-nowrap"
                    >
                      + Agregar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Seccion 3: Ambiente Catarsis */}
      <section id="ambiente" className="py-12 sm:py-16 md:py-20 px-4 sm:px-6 bg-[#F4F6FA] dark:bg-[#04050A] transition-colors duration-200">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 rounded-xl overflow-hidden border border-[#090C15]/10 dark:border-[#4BD5EE]/20 bg-[#090C15] min-h-[320px]">
            <img
              src={CATARSIS_NIGHT_IMAGE}
              alt="Noche de cocteles en Catarsis Resto Bar"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#0284C7] dark:text-[#4BD5EE] font-semibold">
              La Experiencia Catarsis
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#090C15] dark:text-[#FFE81F] [text-wrap:balance]">
              La vida es mejor con pasta y buenos tragos
            </h2>
            <p className="text-sm text-[#4A5568] dark:text-[#A9B4C7] leading-relaxed">
              Disfruta nuestras noches temáticas, pastas frescas y coctelería de la casa. Tu pedido entra al instante
              a cocina y caja para atenderte sin demoras.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="px-5 py-2.5 text-sm font-semibold bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A] rounded-md hover:opacity-95 transition-opacity"
              >
                Confirmar mi pedido ({cartTotalCount})
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer limpio 100% publico: CERO botones administrativos visibles */}
      <footer className="bg-[#04050A] text-[#A9B4C7] border-t border-[#4BD5EE]/15 px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-display text-base font-bold tracking-wider text-[#FFE81F]">
              CATARSIS RESTO · BAR
            </span>
            <span aria-hidden="true">·</span>
            <span>Pastas & Coctelería</span>
          </div>
          <div className="flex items-center gap-5">
            <span>Atención en salón y delivery</span>
          </div>
        </div>
      </footer>

      {/* Modal Personalizar Pasta (Bottom Sheet en movil, Dialog centrado en escritorio) */}
      {customizingPasta && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:px-4">
          <div className="w-full sm:max-w-lg bg-white dark:bg-[#0E1320] text-[#090C15] dark:text-[#F8F5EE] rounded-t-3xl sm:rounded-xl border border-[#090C15]/15 dark:border-[#4BD5EE]/25 shadow-2xl overflow-hidden pb-[env(safe-area-inset-bottom)]">
            <div className="w-10 h-1.5 bg-[#090C15]/15 dark:bg-white/20 rounded-full mx-auto mt-3 sm:hidden" />
            <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4 border-b border-[#090C15]/10 dark:border-white/10">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#090C15] dark:text-[#FFE81F]">
                  {customizingPasta.nombre}
                </h3>
                <p className="text-xs text-[#4A5568] dark:text-[#A9B4C7]">Base S/ {customizingPasta.precio}</p>
              </div>
              <button
                type="button"
                onClick={() => setCustomizingPasta(null)}
                aria-label="Cerrar"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-md hover:bg-[#090C15]/5 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5 max-h-[68dvh] overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5568] dark:text-[#A9B4C7] mb-2">
                  1. Elige tu tipo de pasta
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {PASTA_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedPastaType(type)}
                      className={`py-2 px-3 text-xs font-semibold rounded-md border transition-colors ${
                        selectedPastaType === type
                          ? 'bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A] border-[#090C15] dark:border-[#FFE81F]'
                          : 'bg-white dark:bg-[#04050A] text-[#090C15] dark:text-[#F8F5EE] border-[#090C15]/20 dark:border-white/15 hover:bg-[#EAEFF7] dark:hover:bg-white/10'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5568] dark:text-[#A9B4C7] mb-2">
                  2. Proteína adicional (opcional)
                </label>
                <div className="space-y-1.5">
                  {PROTEINAS_ADICIONALES.map((prot) => (
                    <label
                      key={prot.id}
                      className={`flex items-center justify-between px-3 py-2 rounded-md border text-xs cursor-pointer transition-colors ${
                        selectedProteinaId === prot.id
                          ? 'bg-[#EAEFF7] dark:bg-[#4BD5EE]/15 border-[#0284C7] dark:border-[#4BD5EE]'
                          : 'bg-white dark:bg-[#04050A] border-[#090C15]/15 dark:border-white/15 hover:bg-[#F4F6FA] dark:hover:bg-white/10'
                      }`}
                    >
                      <span className="flex items-center gap-2 font-medium">
                        <input
                          type="radio"
                          name="proteina"
                          checked={selectedProteinaId === prot.id}
                          onChange={() => setSelectedProteinaId(prot.id)}
                          className="accent-[#090C15] dark:accent-[#FFE81F]"
                        />
                        {prot.nombre}
                      </span>
                      <span className="font-semibold text-[#9A7400] dark:text-[#FFE81F] tabular-nums">
                        {prot.precioExtra === 0 ? 'Incluido' : `+S/ ${prot.precioExtra}`}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5568] dark:text-[#A9B4C7] mb-1.5">
                  3. Observaciones para cocina
                </label>
                <input
                  type="text"
                  value={pastaObs}
                  onChange={(e) => setPastaObs(e.target.value)}
                  placeholder="Ej: Poco ají, queso parmesano aparte..."
                  className="w-full px-3 py-2.5 text-base sm:text-sm bg-white dark:bg-[#04050A] border border-[#090C15]/20 dark:border-white/15 rounded-md focus:outline-none focus:border-[#0284C7] dark:focus:border-[#4BD5EE]"
                />
              </div>
            </div>

            <div className="px-5 sm:px-6 py-4 bg-[#EAEFF7] dark:bg-[#090C15] border-t border-[#090C15]/10 dark:border-white/10 flex items-center justify-between gap-3">
              <div className="text-sm font-semibold tabular-nums">
                Total: S/{' '}
                {customizingPasta.precio +
                  (PROTEINAS_ADICIONALES.find((p) => p.id === selectedProteinaId)?.precioExtra || 0)}
              </div>
              <button
                type="button"
                onClick={handleConfirmPasta}
                className="min-h-[44px] px-5 py-2.5 text-xs font-semibold bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A] rounded-md hover:opacity-95"
              >
                Agregar al pedido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Drawer lateral: Mi Pedido */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75">
          <div className="w-full max-w-md bg-white dark:bg-[#0E1320] text-[#090C15] dark:text-[#F8F5EE] h-[100dvh] flex flex-col shadow-2xl border-l border-[#090C15]/10 dark:border-[#4BD5EE]/20">
            <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-b border-[#090C15]/10 dark:border-white/10 flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#090C15] dark:text-[#FFE81F]">Tu Pedido</h2>
                <p className="text-xs text-[#4A5568] dark:text-[#4BD5EE]">
                  {servicioTipo === 'mesa' ? `Mesa ${mesaNumero} · En Salón` : 'Modalidad Delivery'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Cerrar pedido"
                className="p-1.5 rounded-md hover:bg-[#090C15]/5 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 sm:space-y-6">
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 p-1 bg-[#EAEFF7] dark:bg-[#04050A] rounded-md">
                  <button
                    type="button"
                    onClick={() => setServicioTipo('mesa')}
                    className={`flex-1 min-h-[40px] py-1.5 text-xs font-semibold rounded transition-colors ${
                      servicioTipo === 'mesa'
                        ? 'bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A]'
                        : 'text-[#4A5568] dark:text-[#A9B4C7]'
                    }`}
                  >
                    Mesa en Salón
                  </button>
                  <button
                    type="button"
                    onClick={() => setServicioTipo('delivery')}
                    className={`flex-1 min-h-[40px] py-1.5 text-xs font-semibold rounded transition-colors ${
                      servicioTipo === 'delivery'
                        ? 'bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A]'
                        : 'text-[#4A5568] dark:text-[#A9B4C7]'
                    }`}
                  >
                    Delivery
                  </button>
                </div>

                {servicioTipo === 'mesa' ? (
                  <div className="flex items-center justify-between text-sm">
                    <label className="text-[#4A5568] dark:text-[#A9B4C7]">Mesa seleccionada</label>
                    <select
                      value={mesaNumero}
                      onChange={(e) => setMesaNumero(e.target.value)}
                      className="min-h-[40px] px-3 py-1.5 bg-white dark:bg-[#04050A] border border-[#090C15]/20 dark:border-white/15 rounded-md text-base sm:text-sm font-medium"
                    >
                      {Array.from({ length: 12 }, (_, idx) => String(idx + 1)).map((n) => (
                        <option key={n} value={n}>
                          Mesa {n}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="space-y-2.5 pt-1">
                    <p className="text-xs font-semibold">Datos obligatorios para Delivery</p>
                    <input
                      type="text"
                      placeholder="Nombre completo *"
                      value={datosEntrega.nombre}
                      onChange={(e) => setDatosEntrega((p) => ({ ...p, nombre: e.target.value }))}
                      className="w-full min-h-[44px] px-3 py-2 text-base sm:text-xs bg-white dark:bg-[#04050A] border border-[#090C15]/20 dark:border-white/15 rounded-md"
                    />
                    <input
                      type="tel"
                      placeholder="Teléfono / WhatsApp *"
                      value={datosEntrega.telefono}
                      onChange={(e) => setDatosEntrega((p) => ({ ...p, telefono: e.target.value }))}
                      className="w-full min-h-[44px] px-3 py-2 text-base sm:text-xs bg-white dark:bg-[#04050A] border border-[#090C15]/20 dark:border-white/15 rounded-md"
                    />
                    <input
                      type="text"
                      placeholder="Dirección de entrega *"
                      value={datosEntrega.direccion}
                      onChange={(e) => setDatosEntrega((p) => ({ ...p, direccion: e.target.value }))}
                      className="w-full min-h-[44px] px-3 py-2 text-base sm:text-xs bg-white dark:bg-[#04050A] border border-[#090C15]/20 dark:border-white/15 rounded-md"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Referencia"
                        value={datosEntrega.referencia}
                        onChange={(e) => setDatosEntrega((p) => ({ ...p, referencia: e.target.value }))}
                        className="min-h-[44px] px-3 py-2 text-base sm:text-xs bg-white dark:bg-[#04050A] border border-[#090C15]/20 dark:border-white/15 rounded-md"
                      />
                      <select
                        value={datosEntrega.metodo_pago}
                        onChange={(e) => setDatosEntrega((p) => ({ ...p, metodo_pago: e.target.value }))}
                        className="min-h-[44px] px-3 py-2 text-base sm:text-xs bg-white dark:bg-[#04050A] border border-[#090C15]/20 dark:border-white/15 rounded-md"
                      >
                        <option value="Yape / Plin">Yape / Plin</option>
                        <option value="Tarjeta POS">Tarjeta POS</option>
                        <option value="Efectivo">Efectivo</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {cartItems.length === 0 ? (
                <div className="py-10 text-center border border-dashed border-[#090C15]/20 dark:border-white/15 rounded-lg">
                  <p className="text-sm font-medium text-[#4A5568] dark:text-[#A9B4C7]">Tu pedido está vacío</p>
                  <p className="text-xs text-[#64748B] dark:text-[#8E9BB0] mt-1">
                    Agrega pastas o tragos desde la carta para comenzar.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#090C15]/10 dark:divide-white/10 border-t border-b border-[#090C15]/10 dark:border-white/10">
                  {cartItems.map((item) => (
                    <div key={item.id} className="py-3.5 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{item.nombre}</p>
                        {item.opciones.length > 0 && (
                          <p className="text-xs text-[#4A5568] dark:text-[#A9B4C7] mt-0.5">
                            {item.opciones.map((o) => `${o.grupo}: ${o.valor}`).join(' · ')}
                          </p>
                        )}
                        {item.observaciones && (
                          <p className="text-xs text-[#9A7400] dark:text-[#FFE81F] mt-0.5">
                            Obs: {item.observaciones}
                          </p>
                        )}
                        <p className="text-xs font-semibold mt-1 tabular-nums text-[#090C15] dark:text-[#FFE81F]">
                          S/ {(item.precioUnitario * item.cantidad).toFixed(2)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, -1)}
                          aria-label="Reducir cantidad"
                          className="w-7 h-7 flex items-center justify-center border border-[#090C15]/20 dark:border-white/15 rounded hover:bg-[#EAEFF7] dark:hover:bg-white/10"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-5 text-center text-xs font-semibold tabular-nums">
                          {item.cantidad}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, 1)}
                          aria-label="Aumentar cantidad"
                          className="w-7 h-7 flex items-center justify-center border border-[#090C15]/20 dark:border-white/15 rounded hover:bg-[#EAEFF7] dark:hover:bg-white/10"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCartItem(item.id)}
                          aria-label="Quitar producto"
                          className="p-1.5 text-[#64748B] hover:text-red-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#4A5568] dark:text-[#A9B4C7] mb-1">
                  Indicaciones generales (opcional)
                </label>
                <textarea
                  rows={2}
                  value={observacionesPedido}
                  onChange={(e) => setObservacionesPedido(e.target.value)}
                  placeholder="Ej: Traer bebidas primero, cubiertos extra..."
                  className="w-full px-3 py-2 text-base sm:text-xs bg-white dark:bg-[#04050A] border border-[#090C15]/20 dark:border-white/15 rounded-md"
                />
              </div>

              {checkoutError && (
                <p className="text-xs font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-md px-3 py-2">
                  {checkoutError}
                </p>
              )}
            </div>

            <div className="p-4 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] bg-[#EAEFF7] dark:bg-[#090C15] border-t border-[#090C15]/10 dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between text-base font-semibold">
                <span>Total a pagar</span>
                <span className="tabular-nums text-[#090C15] dark:text-[#FFE81F]">
                  S/ {cartSubtotal.toFixed(2)}
                </span>
              </div>
              <button
                type="button"
                onClick={handleConfirmCustomerOrder}
                className="w-full min-h-[48px] py-3 px-4 text-sm font-semibold bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A] rounded-md hover:opacity-95 transition-opacity"
              >
                Confirmar Pedido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de EXITO al confirmar pedido */}
      {successOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
          <div className="w-full max-w-md bg-white dark:bg-[#0E1320] text-[#090C15] dark:text-[#F8F5EE] rounded-2xl border border-[#090C15]/15 dark:border-[#4BD5EE]/30 shadow-2xl p-7 text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 dark:bg-[#4BD5EE]/15 text-emerald-700 dark:text-[#4BD5EE] flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-800 dark:text-[#4BD5EE] font-semibold">
                ¡Pedido Enviado con Éxito!
              </p>
              <h2 className="font-display text-3xl font-semibold tabular-nums text-[#090C15] dark:text-[#FFE81F]">
                Pedido #{successOrder.numero_pedido}
              </h2>
              <p className="text-sm text-[#4A5568] dark:text-[#A9B4C7]">
                {successOrder.tipo === 'delivery'
                  ? `Tu orden de Delivery para ${successOrder.datos_entrega.nombre} fue enviada a Cocina y Caja.`
                  : `Tu pedido para Mesa ${successOrder.mesa_numero} ya fue enviado a Cocina, Barra y Caja.`}
              </p>
            </div>

            <div className="bg-[#EAEFF7] dark:bg-[#04050A] rounded-xl p-4 text-left text-xs space-y-1.5">
              <div className="flex justify-between font-semibold">
                <span>{successOrder.tipo === 'delivery' ? 'DELIVERY' : `MESA ${successOrder.mesa_numero}`}</span>
                <span className="tabular-nums text-[#9A7400] dark:text-[#FFE81F]">
                  S/ {successOrder.total.toFixed(2)}
                </span>
              </div>
              {successOrder.tipo === 'delivery' && (
                <p className="text-[#4A5568] dark:text-[#A9B4C7]">
                  {successOrder.datos_entrega.direccion} · {successOrder.datos_entrega.telefono}
                </p>
              )}
              <p className="text-[#4A5568] dark:text-[#A9B4C7]">{successOrder.items.length} ítem(s) en preparación</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setSuccessOrder(null)}
                className="flex-1 py-2.5 px-4 text-xs font-semibold bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A] rounded-md hover:opacity-95"
              >
                Seguir en la Carta
              </button>
              <button
                type="button"
                onClick={() => {
                  setSuccessOrder(null);
                  setHasSelectedMode(false);
                }}
                className="flex-1 py-2.5 px-4 text-xs font-medium border border-[#090C15]/20 dark:border-white/15 rounded-md hover:bg-[#EAEFF7] dark:hover:bg-white/10"
              >
                Volver al Inicio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Barra de navegacion movil (Thumb Zone <= 52px + safe area) */}
      <nav
        aria-label="Navegación rápida móvil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-[52px] pb-[env(safe-area-inset-bottom)] bg-white/95 dark:bg-[#090C15]/95 backdrop-blur-md border-t border-[#090C15]/10 dark:border-[#4BD5EE]/20 grid grid-cols-4 items-center"
      >
        <a
          href="#pastas"
          className="flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium text-[#4A5568] dark:text-[#D1D9E6] hover:text-[#0284C7] dark:hover:text-[#FFE81F]"
        >
          <UtensilsCrossed className="w-4 h-4 mb-0.5" />
          <span>Pastas</span>
        </a>
        <a
          href="#tragos"
          className="flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium text-[#4A5568] dark:text-[#D1D9E6] hover:text-[#0284C7] dark:hover:text-[#FFE81F]"
        >
          <Wine className="w-4 h-4 mb-0.5" />
          <span>Tragos</span>
        </a>
        <button
          type="button"
          onClick={() => setHasSelectedMode(false)}
          className="flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium text-[#4A5568] dark:text-[#D1D9E6] hover:text-[#0284C7] dark:hover:text-[#4BD5EE]"
        >
          <Compass className="w-4 h-4 mb-0.5" />
          <span className="truncate max-w-[74px]">
            {servicioTipo === 'mesa' ? `Mesa ${mesaNumero}` : 'Delivery'}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="flex flex-col items-center justify-center min-h-[44px] text-[10px] font-semibold text-[#0284C7] dark:text-[#FFE81F] tabular-nums"
        >
          <ShoppingBag className="w-4 h-4 mb-0.5" />
          <span>Pedido ({cartTotalCount})</span>
        </button>
      </nav>

      {/* Toast sutil al agregar platos/tragos */}
      {toastMsg && (
        <div className="fixed bottom-16 md:bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-40 bg-[#090C15] text-[#FFE81F] px-4 py-2.5 rounded-lg shadow-lg border border-[#4BD5EE]/35 text-xs font-medium text-center sm:text-left">
          {toastMsg}
        </div>
      )}

      <OfflineIndicator />

      {/* Modal PIN 4 digitos activado solo con 3 clics en el logo */}
      <RootLoginModal
        open={pinModalOpen}
        profiles={staffProfiles}
        onClose={() => setPinModalOpen(false)}
        onAuthenticated={(profile) => {
          setActiveProfile(profile);
          setPinModalOpen(false);
          setShowStaffDashboard(true);
        }}
      />
    </div>
  );
}
