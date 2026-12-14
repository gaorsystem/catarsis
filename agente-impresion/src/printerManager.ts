import {
  CharacterSet,
  PrinterTypes,
  ThermalPrinter,
} from 'node-thermal-printer';
import {
  buildEscPosTicket,
  renderTicketPreview,
} from './ticketFormatter';
import {
  AgentConfig,
  AreaPreparacion,
  Pedido,
  PedidoItem,
  PrinterAreaConfig,
} from './types';

function resolvePrinterType(typeName: string): PrinterTypes {
  const upper = typeName.toUpperCase();
  if (upper in PrinterTypes) {
    return PrinterTypes[upper as keyof typeof PrinterTypes];
  }
  return PrinterTypes.EPSON;
}

function resolveCharacterSet(charsetName: string): CharacterSet {
  const upper = charsetName.toUpperCase();
  if (upper in CharacterSet) {
    return CharacterSet[upper as keyof typeof CharacterSet];
  }
  return CharacterSet.PC858_EURO;
}

function loadOptionalPrinterDriver(): unknown | undefined {
  try {
    // Opcional en Windows si se usa "printer:NombreImpresora" en vez de "\\localhost\Compartida" o "tcp://IP:9100"
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('@thiagoelg/node-printer');
  } catch {
    return undefined;
  }
}

export class PrinterManager {
  private readonly config: AgentConfig;
  private readonly optionalDriver: unknown | undefined;

  constructor(config: AgentConfig) {
    this.config = config;
    this.optionalDriver = loadOptionalPrinterDriver();
  }

  private createPrinterInstance(areaConfig: PrinterAreaConfig): ThermalPrinter {
    const needsSpoolerDriver = areaConfig.interfaceUri.startsWith('printer:');

    return new ThermalPrinter({
      type: resolvePrinterType(areaConfig.type),
      interface: areaConfig.interfaceUri,
      characterSet: resolveCharacterSet(areaConfig.characterSet),
      removeSpecialCharacters: false,
      lineCharacter: '-',
      width: areaConfig.width,
      driver: needsSpoolerDriver ? this.optionalDriver : undefined,
      options: {
        timeout: areaConfig.timeoutMs,
      },
    });
  }

  public isAreaEnabled(area: AreaPreparacion): boolean {
    return this.config.printers[area].enabled;
  }

  public async checkPrinterStatus(area: AreaPreparacion): Promise<{ ok: boolean; detail: string }> {
    const areaConfig = this.config.printers[area];
    if (!areaConfig.enabled) {
      return { ok: false, detail: `Impresora ${area} deshabilitada en .env` };
    }
    if (this.config.dryRun) {
      return { ok: true, detail: `Modo DRY_RUN (${areaConfig.interfaceUri})` };
    }

    try {
      const printer = this.createPrinterInstance(areaConfig);
      const connected = await printer.isPrinterConnected();
      return {
        ok: connected,
        detail: connected
          ? `Conectada (${areaConfig.mode}: ${areaConfig.interfaceUri})`
          : `Sin respuesta (${areaConfig.mode}: ${areaConfig.interfaceUri})`,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { ok: false, detail: message };
    }
  }

  public async printAreaTicket(
    area: AreaPreparacion,
    pedido: Pedido,
    items: PedidoItem[]
  ): Promise<void> {
    const areaConfig = this.config.printers[area];
    if (!areaConfig.enabled) {
      throw new Error(`La impresora de ${area} esta deshabilitada en la configuracion.`);
    }

    if (items.length === 0) {
      return;
    }

    const ticketInput = {
      localNombre: this.config.localNombre,
      localSubtitulo: this.config.localSubtitulo || undefined,
      area,
      pedido,
      items,
      width: areaConfig.width,
    };

    if (this.config.dryRun) {
      const preview = renderTicketPreview(ticketInput);
      console.log(`\n[DRY-RUN -> ${area.toUpperCase()} (${areaConfig.interfaceUri})]\n${preview}\n`);
      return;
    }

    const printer = this.createPrinterInstance(areaConfig);
    const connected = await printer.isPrinterConnected();
    if (!connected) {
      throw new Error(
        `Impresora ${area} (${areaConfig.mode}: ${areaConfig.interfaceUri}) desconectada o inaccesible.`
      );
    }

    buildEscPosTicket(printer, ticketInput);
    await printer.execute();
  }
}
