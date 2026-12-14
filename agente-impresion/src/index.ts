import { PrintAgent } from './agent';
import { loadConfig } from './config';

async function main(): Promise<void> {
  const config = loadConfig();
  const agent = new PrintAgent(config);

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`\n[Sistema] Senal ${signal} recibida.`);
    await agent.stop();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));

  process.on('unhandledRejection', (reason) => {
    console.error('[Sistema] Promesa no capturada:', reason);
  });

  process.on('uncaughtException', (err) => {
    console.error('[Sistema] Excepcion no capturada:', err);
  });

  await agent.start();
}

main().catch((err) => {
  console.error('[Error Fatal] No se pudo iniciar agente-impresion:', err);
  process.exit(1);
});
