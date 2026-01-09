import { Edge, Node } from '@xyflow/react';

export type Graph = {
  nodes: Node[];
  edges: Edge[];
};

export type NodeConfig = {
  id: string;
  rpsCapacity: number; // max requests per second
  queueCapacity: number; // -1 for unbounded
  failureRate: number; // 0..1
  retry: boolean;
  processingLatencyMs: number; // base server time
};

export type SimConfig = {
  inputRps: number;
  durationSec: number;
  seed?: number;
  nodeOverrides?: Partial<Record<string, Partial<NodeConfig>>>;
  tickMs?: number;
};

export type Metrics = {
  time: number; // seconds from start
  rps: number;
  queueDepth: number;
  p95: number;
  p99: number;
  errorRate: number;
};
