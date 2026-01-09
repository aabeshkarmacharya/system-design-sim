import React from 'react';
import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import { NODE_PRESETS } from "../../config/nodePresets";

type Data = {
  label?: string;
  nodeType?: string;
  visibleHandles?: string[];
  processingLatencyMs?: number;
  costPerHour?: number;
};

const size = 260; // node outer width (must match Canvas snapping width)
const handleSize = 10;

const SDComponentNode: React.FC<NodeProps<Node<Data>>> = ({ data }) => {
  const label = data?.label ?? 'Node';
  const type = data?.nodeType;
  const latencyMs = Number(data?.processingLatencyMs ?? 0);
  const cost = Number(data?.costPerHour ?? 0);

  const dotStyle = {
    width: handleSize,
    height: handleSize,
    borderRadius: '100%',
    zIndex: 5,
    cursor: 'crosshair',
    background: '#1976d2',
    border: '1px solid #000',
  } as React.CSSProperties

  const positions: Array<{
    id: string;
    pos: Position;
  }> = [
    { id: 'top', pos: Position.Top },
    { id: 'bottom', pos: Position.Bottom },
    { id: 'left', pos: Position.Left },
    { id: 'right', pos: Position.Right },
  ];
  const iconPreset = NODE_PRESETS[type || 'server']
  const icon = iconPreset?.style?.icon({width: 20, height: 20, color: iconPreset.style.color }) as React.JSX.Element

  return (
    <div
      style={{
        width: size,
        height: 140,
        // color: '#e5e7eb',
        display: 'flex',
        flexDirection: 'column',
        padding: '10px',
        rowGap: '15px',
      }}
      role="group"
      aria-label={label}
      title={label}
    >
      {/* Header: icon, title, status dot, kebab */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <div style={{ width: 24, height: 24, display: 'grid', placeItems: 'center' }}>
            {icon}
          </div>
          <div style={{
            fontSize: 20,
            color: '#3f3f42',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            maxWidth: '180px'
          }}>{label}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{
            width: ".5rem",
            height: ".5rem",
            borderRadius: 999999,
            background: '#10b981',
            marginRight: '.25rem'
          }}/>
          <button aria-hidden title="menu" style={{ color: '#9ca3af' }}>⋯</button>
        </div>
      </div>

      {/*/!* Middle: metric title and progress bar *!/*/}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 12,
          color: '#3c3c42'
        }}>
          <span>{type === 'client' ? 'Requests' : 'Load'}</span>
          <span>0%</span>
        </div>
        <div style={{
          height: 6,
          borderRadius: 999,
          background: 'hsl(217.2 91.2% 59.8%)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '50%', background: 'rgb(34 197 94)' }}/>
        </div>
      </div>

      {/*/!* Footer: latency and cost (client shows latency only + req/sec label) *!/*/}
      <div style={{ display: 'flex', gap: 12, fontSize: 12, color: '#363c43' }}>
        {type === 'client' ? (
          <>
            <span>Latency: 0 ms</span>
            <span>0 req/s</span>
          </>
        ) : (
          <>
            <span>Latency: {latencyMs} ms</span>
            <span>Cost: ${cost}/hr</span>
          </>
        )}
      </div>

      {/* Connection handles: show transparent target connection behind source connection to allow starting and ending connections on the same handle visually */}
      {positions.map(({ id, pos }) => (
        <React.Fragment key={id}>
          <Handle
            id={id}
            type="target"
            position={pos}
            style={{
              // Keep the target handle interactive but visually subtle to avoid rendering two dots on top
              opacity: 0.01,
              ...dotStyle,
            }}
          />
          <Handle
            id={id}
            type="source"
            position={pos}
            style={{
              ...dotStyle,
            }}
          />
        </React.Fragment>
      ))}
    </div>
  );
};

export default React.memo(SDComponentNode);
