import { create } from 'zustand';
import { applyEdgeChanges, applyNodeChanges, Edge, Node } from '@xyflow/react';

export type Metrics = {
  time: number;
  rps: number;
  queueDepth: number;
  p95: number;
  p99: number;
  errorRate: number;
};

type DiagramState = {
  nodes: Node[];
  edges: Edge[];
  metrics: Metrics | null;
  selectedNodeId: string | null;
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  addNode: (node: Node) => void;
  setMetrics: (m: Metrics | null) => void;
  setSelectedNodeId: (id: string | null) => void;
  onNodesChange: (nodes: Parameters<typeof applyNodeChanges>[0]) => void;
  onEdgesChange: (edges: Parameters<typeof applyEdgeChanges>[0]) => void;
  updateNodeData: (id: string, partial: Record<string, unknown>) => void;
};

export const useDiagramStore = create<DiagramState>((set) => ({
  nodes: [],
  edges: [],
  metrics: null,
  selectedNodeId: null,
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  addNode: (node) => set((s) => ({ nodes: [...s.nodes, node] })),
  setMetrics: (metrics) => set({ metrics }),
  setSelectedNodeId: (id) => set({ selectedNodeId: id }),
  onNodesChange: (changes) => set((s) => ({
     nodes: applyNodeChanges(changes, s.nodes),
    })),
  onEdgesChange: (changes) => set((s) => ({
    edges: applyEdgeChanges(changes, s.edges),
  })),
  updateNodeData: (id, partial) =>
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id
          ? {
              ...n,
              data: { ...n.data, ...partial },
            }
          : n
      ),
    })),
}));
