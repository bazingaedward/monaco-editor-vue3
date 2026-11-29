let reported = false;

declare const __VITE_WORKER_DEV__: boolean | null;

export async function prepareWorkers() {
  const development = typeof __VITE_WORKER_DEV__ === 'undefined' ? import.meta.env.DEV : __VITE_WORKER_DEV__;
  if (development === null || typeof window === 'undefined') return;
  const { getWorker: defaultWorker } = await import('../workers/index.mjs');
  const environment = (self.MonacoEnvironment ??= {});
  if (environment.getWorker === defaultWorker) return;
  const provider = typeof environment.getWorker === 'function' ? 'getWorker'
    : typeof environment.getWorkerUrl === 'function' ? 'getWorkerUrl' : undefined;
  if (provider) {
    if (development && !reported) {
      console.info(`[MonacoEditorVue3] Using your MonacoEnvironment.${provider} for workers.`);
      reported = true;
    }
    return;
  }
  environment.getWorker = defaultWorker;
}
