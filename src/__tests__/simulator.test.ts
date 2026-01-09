import { describe, it, expect } from 'vitest';
import { Simulator } from '../sim/worker';
import { Metrics } from "../sim/types";

const graph = { nodes: [], edges: [] };

describe('Simulator', () => {
  it('emits metrics callbacks and supports stop()', async () => {
    const sim = new Simulator();

    const m = await new Promise<import('../sim/worker').Metrics>((resolve) => {
      sim.start(
        graph as any,
        { inputRps: 10, durationSec: 60, tickMs: 20 },
        ((metrics: Metrics) => {
          resolve(metrics);
        }) as any
      );
    });

    // Basic shape checks
    expect(typeof m.time).toBe('number');
    expect(typeof m.rps).toBe('number');
    expect(typeof m.queueDepth).toBe('number');
    expect(typeof m.p95).toBe('number');
    expect(typeof m.p99).toBe('number');
    expect(typeof m.errorRate).toBe('number');

    await sim.stop();
  });
});
