import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('Monaco worker setup', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.spyOn(console, 'info').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('adds a default factory once and keeps other environment settings', async () => {
    vi.stubGlobal('MonacoEnvironment', { baseUrl: '/monaco/' });
    const { prepareWorkers } = await import('./workers');
    await prepareWorkers();
    const factory = self.MonacoEnvironment?.getWorker;
    await prepareWorkers();
    expect(typeof factory).toBe('function');
    expect(self.MonacoEnvironment).toEqual({ baseUrl: '/monaco/', getWorker: factory });
    expect(console.info).not.toHaveBeenCalled();
  });

  it.each([
    [{ getWorkerUrl: vi.fn() }, 'getWorkerUrl'],
    [{ getWorker: vi.fn() }, 'getWorker'],
    [{ getWorker: vi.fn(), getWorkerUrl: vi.fn() }, 'getWorker'],
  ] as const)('keeps custom providers and reports the active one once', async (providers, active) => {
    vi.stubGlobal('MonacoEnvironment', { ...providers });
    const { prepareWorkers } = await import('./workers');
    await prepareWorkers();
    await prepareWorkers();
    expect(self.MonacoEnvironment).toEqual(providers);
    expect(console.info).toHaveBeenCalledTimes(1);
    expect(console.info).toHaveBeenCalledWith(expect.stringContaining('MonacoEnvironment.' + active + ' '));
  });
});
