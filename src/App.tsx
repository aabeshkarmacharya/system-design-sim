import React from 'react';
import Canvas from './components/Canvas';
import { useDiagramStore } from './store/diagram';
import { v4 as uuidv4 } from 'uuid';
import { saveDiagram, loadLatestDiagram } from './storage/db';
import { createSimClient, SimClient } from './sim/workerClient';
import { NODE_PRESETS, DEFAULT_NODE } from './config/nodePresets';

const palette = [
  'client',
  'server',
  'database',
  'dns',
  'cdn',
  'load-balancer',
  'cache',
  'nosql',
] as const;

const App: React.FC = () => {
  const { nodes, edges, setNodes, setEdges, addNode, metrics, setMetrics} = useDiagramStore();
  const selectedNodeId = useDiagramStore((s) => s.selectedNodeId);
  const updateNodeData = useDiagramStore((s) => s.updateNodeData);
  const [sim, setSim] = React.useState<SimClient | null>(null);
  const [isRunning, setIsRunning] = React.useState(false);

  React.useEffect(() => {
    // Load latest diagram
    loadLatestDiagram().then((d) => {
      if (d) {
        setNodes(d.nodes);
        setEdges(d.edges);
      }
    });
  }, [setNodes, setEdges]);

  React.useEffect(() => {
    // Autosave on changes
    const id = setTimeout(() => {
      saveDiagram({ nodes, edges });
    }, 400);
    return () => clearTimeout(id);
  }, [nodes, edges]);

  const onDropNode = (type: string, position: { x: number; y: number }) => {
    const id = uuidv4();
    const preset = NODE_PRESETS[type] ?? DEFAULT_NODE;
    addNode({
      id,
      type: 'default',
      position,
      data: {
        label: `${preset.label}`,
        nodeType: type,
        rpsCapacity: preset.rpsCapacity,
        queueCapacity: preset.queueCapacity,
        failureRate: preset.failureRate,
        retry: preset.retry,
        processingLatencyMs: preset.processingLatencyMs,
        costPerHour: preset.costPerHour ?? 0,
      },
    } as any);
  };

  const start = async () => {
    if (!sim) {
      const c = await createSimClient();
      setSim(c);
      await c.start({ nodes, edges }, { inputRps: 200, durationSec: 3600, tickMs: 500 }, (m) => {
        setMetrics(m);
      });
      setIsRunning(true);
    } else {
      await sim.start({ nodes, edges }, { inputRps: 200, durationSec: 3600, tickMs: 500 }, (m) => {
        setMetrics(m);
      });
      setIsRunning(true);
    }
  };

  const stop = async () => {
    if (sim) {
      await sim.stop();
    }
    setIsRunning(false);
  };

  return (
    <div className="app">
      <div className="sidebar">
        <h3>Components</h3>
        {palette.map((type) => {
          const p = NODE_PRESETS[type] ?? DEFAULT_NODE;
          return (
          <div
            key={type}
            className="palette-item"
            style={{ background: p.color }}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('application/reactflow', type);
              e.dataTransfer.effectAllowed = 'move';
            }}
          >
            {p.label}
          </div>
          );
        })}
        <div style={{ marginTop: 16 }}>
          <button onClick={start} disabled={isRunning}>
            Start Simulation
          </button>
          <button onClick={stop} disabled={!isRunning} style={{ marginLeft: 8 }}>
            Stop
          </button>
        </div>
        <div className="metrics">
          <h4>Metrics</h4>
          {metrics ? (
            <ul>
              <li>Time: {metrics.time.toFixed(1)}s</li>
              <li>RPS: {metrics.rps.toFixed(1)}</li>
              <li>Queue: {metrics.queueDepth}</li>
              <li>p95: {metrics.p95.toFixed(1)} ms</li>
              <li>p99: {metrics.p99.toFixed(1)} ms</li>
              <li>Error rate: {(metrics.errorRate * 100).toFixed(2)}%</li>
            </ul>
          ) : (
            <div>No data</div>
          )}
        </div>
      </div>
      <Canvas onDropNode={onDropNode} />
      <RightConfigBar
        selectedNodeId={selectedNodeId}
        onChange={(partial) => {
          if (selectedNodeId) updateNodeData(selectedNodeId, partial);
        }}
        node={selectedNodeId ? nodes.find((n) => n.id === selectedNodeId) ?? null : null}
      />
    </div>
  );
};

export default App;

type RightBarProps = {
  selectedNodeId: string | null;
  node: any | null;
  onChange: (partial: Record<string, unknown>) => void;
};

const RightConfigBar: React.FC<RightBarProps> = ({ selectedNodeId, node, onChange }) => {
  if (!selectedNodeId || !node) return <div className="rightbar"><h3>Node Config</h3><div>Select a node</div></div>;

  const d = node.data || {};

  return (
    <div className="rightbar">
      <h3>Node Config</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <label>
          <div>Label</div>
          <input
            type="text"
            value={String(d.label ?? '')}
            onChange={(e) => onChange({ label: e.target.value })}
          />
        </label>
        <label>
          <div>RPS Capacity</div>
          <input
            type="number"
            min={1}
            value={Number(d.rpsCapacity ?? 100)}
            onChange={(e) => onChange({ rpsCapacity: Number(e.target.value) })}
          />
        </label>
        <label>
          <div>Queue Capacity (-1 = unbounded)</div>
          <input
            type="number"
            value={Number(d.queueCapacity ?? 1000)}
            onChange={(e) => onChange({ queueCapacity: Number(e.target.value) })}
          />
        </label>
        <label>
          <div>Failure Rate (0..1)</div>
          <input
            type="number"
            min={0}
            max={1}
            step={0.001}
            value={Number(d.failureRate ?? 0)}
            onChange={(e) => onChange({ failureRate: Number(e.target.value) })}
          />
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="checkbox"
            checked={Boolean(d.retry)}
            onChange={(e) => onChange({ retry: e.target.checked })}
          />
          Retry
        </label>
        <label>
          <div>Processing Latency (ms)</div>
          <input
            type="number"
            min={0}
            value={Number(d.processingLatencyMs ?? 0)}
            onChange={(e) => onChange({ processingLatencyMs: Number(e.target.value) })}
          />
        </label>
      </div>
    </div>
  );
};
