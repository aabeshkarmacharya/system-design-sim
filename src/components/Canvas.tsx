import React, { useCallback, useMemo } from 'react';
import {
  ReactFlow,
  addEdge,
  Background,
  Connection,
  ConnectionMode,
  Controls,
  MiniMap,
  OnConnect,
  OnReconnect,
  MarkerType,
  useEdgesState,
  useNodesState,
  useReactFlow,
  ReactFlowProvider,
  reconnectEdge, BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useDiagramStore } from '../store/diagram';
import SquareNode from './nodes/SquareNode';

type Props = {
  onDropNode: (type: string, position: { x: number; y: number }) => void;
};

const CanvasInner: React.FC<Props> = ({ onDropNode }) => {
  const rf = useReactFlow();
  const nodes = useDiagramStore((s) => s.nodes);
  const edges = useDiagramStore((s) => s.edges);
  const onNodesChange = useDiagramStore((s) => s.onNodesChange);
  const onEdgesChange = useDiagramStore((s) => s.onEdgesChange);
  const setEdges = useDiagramStore((s) => s.setEdges);
  const setSelectedNodeId = useDiagramStore((s) => s.setSelectedNodeId);
  const selectedNodeId = useDiagramStore((s) => s.selectedNodeId);

  const [rfNodes, setRfNodes, _onNodesChange] = useNodesState(nodes);
  const [rfEdges, setRfEdges, _onEdgesChange] = useEdgesState(edges);

  React.useEffect(() => setRfNodes(nodes), [nodes, setRfNodes]);
  React.useEffect(() => setRfEdges(edges), [edges, setRfEdges]);

  const onConnect: OnConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;

      // Enforce at most one edge per ordered node pair (source -> target)
      const existing = rfEdges.find(
        (e) => e.source === connection.source && e.target === connection.target
      );

      let next;
      if (existing) {
        // Update the existing edge's handles instead of adding a duplicate
        next = rfEdges.map((e) =>
          e.id === existing.id
            ? {
              ...e,
              sourceHandle: connection.sourceHandle ?? e.sourceHandle,
              targetHandle: connection.targetHandle ?? e.targetHandle,
            }
            : e
        );
      } else {
        next = addEdge({ ...connection, animated: true, reconnectable: true }, rfEdges);
      }

      setEdges(next);
      setRfEdges(next);
    },
    [rfEdges, setEdges, setRfEdges]
  );

  const onReconnect: OnReconnect = useCallback(
    (oldEdge, newConnection) => {
      const updatedEdge = { ...newConnection, animated: oldEdge.animated, updatable: true } as any;

      // If reconnection would duplicate an existing (source -> target), remove the other one
      const conflict = rfEdges.find(
        (e) =>
          e.id !== oldEdge.id &&
          e.source === updatedEdge.source &&
          e.target === updatedEdge.target
      );

      let base = rfEdges;
      if (conflict) {
        base = rfEdges.filter((e) => e.id !== conflict.id);
      }

      const updated = reconnectEdge(oldEdge, updatedEdge, base);
      setEdges(updated);
      setRfEdges(updated);
    },
    [rfEdges, setEdges, setRfEdges]
  );

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow');
      // Convert screen coordinates to flow (graph) coordinates so drop lands under the cursor
      const position = rf.screenToFlowPosition({ x: event.clientX, y: event.clientY });
      onDropNode(type, position);
    },
    [onDropNode, rf]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const nodeTypes = useMemo(() => ({ sdNode: SquareNode, default: SquareNode }), []);

  return (
    <div className="canvas" onDrop={onDrop} onDragOver={onDragOver}>
      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onReconnect={onReconnect}
        nodeTypes={nodeTypes}
        edgesReconnectable={true}
        defaultEdgeOptions={{
          type: 'step',
          animated: true,
          markerEnd: { type: MarkerType.ArrowClosed, width: 30, height: 30, color: '#5f6073' },
        }}
        connectionMode={ConnectionMode.Strict}
        reconnectRadius={20}
        onSelectionChange={(params) => {
          const firstId = params.nodes?.[0]?.id ?? null;
          if (firstId !== selectedNodeId) {
            setSelectedNodeId(firstId);
          }
        }}
        deleteKeyCode={["Delete", "Backspace"]}
        fitView
      >
        <MiniMap/>
        <Controls/>
        <Background variant={BackgroundVariant.Dots} color="#334155" gap={18} size={1}/>
      </ReactFlow>
    </div>
  );
};

const Canvas: React.FC<Props> = (props) => {
  return (
    <ReactFlowProvider>
      <CanvasInner {...props} />
    </ReactFlowProvider>
  );
};

export default Canvas;
