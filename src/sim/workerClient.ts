import * as Comlink from 'comlink';

export type Graph = import('@xyflow/react').ReactFlowJsonObject | { nodes: any[]; edges: any[] };
export type SimConfig = {
  inputRps: number;
  durationSec: number;
  tickMs?: number;
};
export type Metrics = {
  time: number;
  rps: number;
  queueDepth: number;
  p95: number;
  p99: number;
  errorRate: number;
};

export interface SimApi {
  start(graph: Graph, cfg: SimConfig, cb: (m: Metrics) => void): Promise<void>;
  stop(): Promise<void>;
}

export interface SimClient {
  start(graph: Graph, cfg: SimConfig, cb: (m: Metrics) => void): Promise<void>;
  stop(): Promise<void>;
  terminate(): void;
}

export async function createSimClient(): Promise<SimClient> {
  const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  const api = Comlink.wrap<SimApi>(worker);

  return {
    async start(graph, cfg, cb) {
      await api.start(graph, cfg, Comlink.proxy(cb));
    },
    async stop() {
      await api.stop();
    },
    terminate() {
      worker.terminate();
    },
  };
}
