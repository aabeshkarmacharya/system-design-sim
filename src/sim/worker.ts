import * as Comlink from 'comlink';
import type { Edge, Node } from '@xyflow/react';

type Graph = { nodes: Node[]; edges: Edge[] };
type SimConfig = {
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

type Callback = (m: Metrics) => void;

export class Simulator {
  private timer: number | null = null;
  private startTs = 0;
  private processed = 0;
  private errors = 0;
  private queueDepth = 0;
  private latencies: number[] = [];
  private cfg: SimConfig | null = null;

  async start(graph: Graph, cfg: SimConfig, cb: Comlink.ProxyMarked & Callback) {
    await this.stop();
    this.cfg = { ...cfg, tickMs: cfg.tickMs ?? 500 };
    this.startTs = Date.now();
    this.processed = 0;
    this.errors = 0;
    this.queueDepth = 0;
    this.latencies = [];

    const capacity = estimateCapacity(graph);
    const failureRate = estimateFailureRate(graph);
    const serverMs = estimateServerMs(graph);
    const tickMs = this.cfg.tickMs!;

    // Attempt to set up a simjs-based DES to align with guidelines
    // This is optional; if simjs is unavailable, we fall back to the simple loop below
    let sim: any | null = null;
    try {
      // dynamic import to avoid bundling issues if environment differs
      const simModuleId = 'simjs';
      // Use variable + @vite-ignore to avoid Vite resolving at build time
      const mod: any = await import(/* @vite-ignore */ (simModuleId as any));
      // Create a simple environment if available
      // Different versions expose different APIs; guard everything with try/catch
      if (mod) {
        // Some simjs dist exposes Sim or default
        const SimCtor = mod.Sim || mod.default || mod;
        if (SimCtor) {
          sim = new SimCtor();
          // We don't fully build process graph here; we still use our tick, but we can use sim's random
          // seed if available and step functions as needed.
          if (sim && typeof sim.setLogger === 'function') {
            sim.setLogger(() => {});
          }
        }
      }
    } catch {
      // ignore; fallback loop will be used
    }

    this.timer = setInterval(() => {
      const now = Date.now();
      const elapsedSec = (now - this.startTs) / 1000;
      if (elapsedSec >= this.cfg!.durationSec) {
        this.stop();
        return;
      }

      // if simjs RNG is present, prefer it for arrivals
      const lambda = this.cfg!.inputRps * (tickMs / 1000);
      const arrivals = sim && sim.random && typeof sim.random.exponential === 'function'
        ? boundedPoissonWithSim(lambda, sim)
        : poisson(lambda);
      this.queueDepth += arrivals;

      // process up to capacity per tick
      const canProcess = Math.min(this.queueDepth, Math.max(0, Math.floor(capacity * (tickMs / 1000))));
      this.queueDepth -= canProcess;

      let succeeded = 0;
      for (let i = 0; i < canProcess; i++) {
        if (Math.random() < failureRate) {
          this.errors++;
          // retry once by putting back to queue
          this.queueDepth++;
        } else {
          succeeded++;
          const jitter = randn_bm() * (serverMs * 0.1);
          const latency = Math.max(1, serverMs + jitter + (this.queueDepth > 0 ? (this.queueDepth / Math.max(1, capacity)) * 1000 : 0));
          this.latencies.push(latency);
          if (this.latencies.length > 2000) this.latencies.shift();
        }
      }
      this.processed += succeeded;

      const metrics: Metrics = {
        time: elapsedSec,
        rps: this.processed / Math.max(1e-6, elapsedSec),
        queueDepth: this.queueDepth,
        p95: percentile(this.latencies, 0.95) ?? 0,
        p99: percentile(this.latencies, 0.99) ?? 0,
        errorRate: this.errors / Math.max(1, this.processed + this.errors),
      };

      cb(metrics);
    }, tickMs) as unknown as number;
  }

  async stop() {
    if (this.timer != null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}

function estimateCapacity(graph: Graph): number {
  // naive: average rpsCapacity from node data if present, else default 100
  if (!graph.nodes.length) return 100;
  const caps = graph.nodes.map((n) => (n.data?.rpsCapacity as number) ?? 100);
  // approximate bottleneck: take min of path capacity; we don't compute paths yet -> use min
  return Math.max(1, Math.min(...caps));
}

function estimateFailureRate(graph: Graph): number {
  if (!graph.nodes.length) return 0.01;
  // combine failure rates conservatively
  const rates = graph.nodes.map((n) => (n.data?.failureRate as number) ?? 0.01);
  return Math.min(0.5, rates.reduce((a, b) => 1 - (1 - a) * (1 - b), 0));
}

function estimateServerMs(graph: Graph): number {
  if (!graph.nodes.length) return 10;
  const ms = graph.nodes.map((n) => (n.data?.processingLatencyMs as number) ?? 10);
  return ms.reduce((a, b) => a + b, 0); // sum along pipeline
}

function percentile(arr: number[], p: number): number | null {
  if (!arr.length) return null;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor(p * sorted.length)));
  return sorted[idx];
}

function poisson(lambda: number): number {
  // Knuth
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L);
  return k - 1;
}

function randn_bm(): number {
  // Box-Muller
  let u = 0,
    v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

const api = new Simulator();
// Only expose when running inside a real Worker context
// @ts-ignore
const isWorkerContext = typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope;
if (isWorkerContext) {
  Comlink.expose(api);
}

// Note: class is exported above for direct unit testing

// Use simjs RNG (if available) to generate an approximate Poisson count per tick
// by summing exponential inter-arrival times until exceeding 1 tick unit.
// lambda is the expected count per tick unit.
function boundedPoissonWithSim(lambda: number, sim: any): number {
  if (!lambda || lambda <= 0) return 0;
  // If exponential(mean) available
  const exp = sim?.random?.exponential;
  if (typeof exp !== 'function') return poisson(lambda);
  let t = 0;
  let count = 0;
  // mean inter-arrival time for a Poisson process with rate lambda per tick is 1/lambda
  const mean = 1 / lambda;
  while (t < 1) {
    const ia = exp(mean);
    if (!Number.isFinite(ia) || ia <= 0) break;
    t += ia;
    if (t < 1) count++;
  }
  return count;
}
