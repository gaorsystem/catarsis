import fs from 'fs';
import path from 'path';
import {
  AreaPreparacion,
  LocalQueueFile,
  PedidoCompleto,
  QueuedPrintJob,
} from './types';

export class LocalPrintQueue {
  private readonly filePath: string;
  private readonly maxRetries: number;
  private readonly baseDelayMs: number;
  private state: LocalQueueFile;

  constructor(filePath: string, maxRetries: number, baseDelayMs: number) {
    this.filePath = filePath;
    this.maxRetries = maxRetries;
    this.baseDelayMs = baseDelayMs;
    this.state = this.loadFromDisk();
  }

  private ensureDirectory(): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  private loadFromDisk(): LocalQueueFile {
    this.ensureDirectory();
    if (!fs.existsSync(this.filePath)) {
      return {
        version: 1,
        updatedAt: new Date().toISOString(),
        jobs: {},
      };
    }

    try {
      const raw = fs.readFileSync(this.filePath, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<LocalQueueFile>;
      return {
        version: parsed.version || 1,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
        jobs: parsed.jobs || {},
      };
    } catch (err) {
      console.error('[Cola JSON] Error leyendo archivo local, se crea respaldo:', err);
      const backupPath = `${this.filePath}.corrupt-${Date.now()}`;
      try {
        fs.copyFileSync(this.filePath, backupPath);
      } catch {
        // ignorar si no se pudo copiar
      }
      return {
        version: 1,
        updatedAt: new Date().toISOString(),
        jobs: {},
      };
    }
  }

  private saveToDisk(): void {
    this.ensureDirectory();
    this.state.updatedAt = new Date().toISOString();
    const tmpPath = `${this.filePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(this.state, null, 2), 'utf-8');
    fs.renameSync(tmpPath, this.filePath);
  }

  public getJob(pedidoId: string): QueuedPrintJob | undefined {
    return this.state.jobs[pedidoId];
  }

  public hasJob(pedidoId: string): boolean {
    return Boolean(this.state.jobs[pedidoId]);
  }

  public getAllJobs(): QueuedPrintJob[] {
    return Object.values(this.state.jobs).sort((a, b) =>
      a.createdAt.localeCompare(b.createdAt)
    );
  }

  public getDueJobs(now = Date.now()): QueuedPrintJob[] {
    return this.getAllJobs().filter((job) => job.nextRetryAt <= now);
  }

  public size(): number {
    return Object.keys(this.state.jobs).length;
  }

  public upsertJob(
    pedidoId: string,
    numeroDisplay: string,
    snapshot?: PedidoCompleto,
    requiredAreas?: { cocina: boolean; barra: boolean }
  ): QueuedPrintJob {
    const existing = this.state.jobs[pedidoId];
    const nowIso = new Date().toISOString();

    if (existing) {
      if (snapshot) {
        existing.snapshot = snapshot;
      }
      if (requiredAreas) {
        existing.areas.cocina.required = requiredAreas.cocina;
        existing.areas.barra.required = requiredAreas.barra;
      }
      existing.updatedAt = nowIso;
      this.saveToDisk();
      return existing;
    }

    const job: QueuedPrintJob = {
      pedidoId,
      numeroDisplay,
      createdAt: nowIso,
      updatedAt: nowIso,
      attempts: 0,
      nextRetryAt: Date.now(),
      lastError: null,
      awaitingAck: false,
      areas: {
        cocina: { required: requiredAreas?.cocina ?? false, printed: false },
        barra: { required: requiredAreas?.barra ?? false, printed: false },
      },
      snapshot,
    };

    this.state.jobs[pedidoId] = job;
    this.saveToDisk();
    return job;
  }

  public markAreaPrinted(pedidoId: string, area: AreaPreparacion): void {
    const job = this.state.jobs[pedidoId];
    if (!job) return;
    job.areas[area].printed = true;
    job.areas[area].lastError = undefined;
    job.updatedAt = new Date().toISOString();
    this.saveToDisk();
  }

  public markAreaFailed(pedidoId: string, area: AreaPreparacion, errorMsg: string): void {
    const job = this.state.jobs[pedidoId];
    if (!job) return;
    job.areas[area].lastError = errorMsg;
    job.updatedAt = new Date().toISOString();
    this.saveToDisk();
  }

  public markAwaitingAck(pedidoId: string): void {
    const job = this.state.jobs[pedidoId];
    if (!job) return;
    job.awaitingAck = true;
    job.updatedAt = new Date().toISOString();
    this.saveToDisk();
  }

  public scheduleRetry(pedidoId: string, errorMsg: string): QueuedPrintJob | undefined {
    const job = this.state.jobs[pedidoId];
    if (!job) return undefined;

    job.attempts += 1;
    job.lastError = errorMsg;
    job.updatedAt = new Date().toISOString();

    // Backoff exponencial con tope de 60 segundos; si supera MAX_RETRIES sigue intentando cada 60s
    // para que un corte largo de internet o impresora apagada nunca pierda comandas.
    const exponent = Math.min(job.attempts - 1, this.maxRetries);
    const delayMs = Math.min(this.baseDelayMs * Math.pow(2, exponent), 60000);
    job.nextRetryAt = Date.now() + delayMs;

    this.saveToDisk();
    return job;
  }

  public resetDueTimesForReconnect(): void {
    const now = Date.now();
    let changed = false;
    for (const job of Object.values(this.state.jobs)) {
      if (job.nextRetryAt > now) {
        job.nextRetryAt = now;
        changed = true;
      }
    }
    if (changed) {
      this.saveToDisk();
    }
  }

  public removeJob(pedidoId: string): void {
    if (!this.state.jobs[pedidoId]) return;
    delete this.state.jobs[pedidoId];
    this.saveToDisk();
  }
}
