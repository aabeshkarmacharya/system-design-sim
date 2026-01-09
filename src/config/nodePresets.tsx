import React from "react";

export type NodeStyle = {
  color: string;
  icon: (props: React.SVGProps<SVGSVGElement>) => React.JSX.Element;
}


export type NodePreset = {
  style?: NodeStyle;
  rpsCapacity: number;
  queueCapacity: number; // -1 for unbounded
  failureRate: number; // 0..1
  retry: boolean;
  processingLatencyMs: number;
  costPerHour?: number;
  label: string;
  [key: string]: any;
};

// Default presets per component type
export const NODE_PRESETS: Record<string, NodePreset> = {
  client: {
    rpsCapacity: 1000,
    queueCapacity: 1000,
    failureRate: 0.01,
    retry: true,
    processingLatencyMs: 5,
    costPerHour: 0,
    label: 'Client',
    style: {
      color: 'rgb(59 130 246)',
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg width={props.width} height={props.height} viewBox="0 0 24 24" fill="none" stroke="currentColor"
             strokeWidth="2"
             strokeLinecap="round" strokeLinejoin="round" aria-hidden
             style={{ color: props.color }}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
          <circle cx="9" cy="7" r="4"></circle>
          <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
        </svg>)
    }
  },
  server: {
    rpsCapacity: 500,
    queueCapacity: 2000,
    failureRate: 0.02,
    retry: true,
    processingLatencyMs: 15,
    costPerHour: 100,
    label: 'Server',
    style: {
      color: 'rgb(168 85 247)',
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg width={props.width} height={props.height} stroke="currentColor" fill="none" strokeWidth="2"
             strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden
             style={{ color: props.color }}>
          <rect width="20" height="8" x="2" y="2" rx="2" ry="2"></rect>
          <rect width="20" height="8" x="2" y="14" rx="2" ry="2"></rect>
          <line x1="6" x2="6.01" y1="6" y2="6"></line>
          <line x1="6" x2="6.01" y1="18" y2="18"></line>
        </svg>)
    }
  },
  database: {
    rpsCapacity: 300,
    queueCapacity: 5000,
    failureRate: 0.03,
    retry: true,
    processingLatencyMs: 20,
    costPerHour: 200,
    color: '#fff3e0',
    label: 'Database',
    style: {
      color: 'rgb(168 85 247)',
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg width={props.width} height={props.height} viewBox="0 0 24 24" fill="none" stroke="currentColor"
             strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
             style={{ color: props.color }} aria-hidden>
          <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
          <path d="M3 5V19A9 3 0 0 0 21 19V5"></path>
          <path d="M3 12A9 3 0 0 0 21 12"></path>
        </svg>)
    }
  },
  dns: {
    rpsCapacity: 100000,
    queueCapacity: 100000,
    failureRate: 0.005,
    retry: true,
    processingLatencyMs: 2,
    costPerHour: 10,
    color: '#ede7f6',
    label: 'DNS',
    style: {
      color: 'rgb(168 85 247)',
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg width={props.width} height={props.height} viewBox="0 0 24 24" fill="none"
             stroke="currentColor"
             strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              style={{ color: props.color }} aria-hidden>
          <path d="M 22,12 A 10,10 0 1,0 12,22"/>
          <path d="M 12,2 a 14.5,14.5 0 0,0 0,20"/>
          <path d="M 12,2 a 14.5,14.5 0 0,1 4,10"/>
          <path d="M2 12h20"/>
          <rect rx="1" x="15" y="15" width="8" height="1"/>
          <rect rx="1" x="15" y="19" width="5" height="1"/>
        </svg>)
    }
  },
  cdn: {
    rpsCapacity: 200000,
    queueCapacity: 200000,
    failureRate: 0.005,
    retry: true,
    processingLatencyMs: 3,
    costPerHour: 50,
    color: '#e0f7fa',
    label: 'CDN',
    style: {
      color: 'rgb(168 85 247)',
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg width={props.width} height={props.height} stroke="currentColor" fill="none" strokeWidth="2"
             strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden
             style={{ color: props.color }}>
          <rect width="20" height="8" x="2" y="2" rx="2" ry="2"></rect>
          <rect width="20" height="8" x="2" y="14" rx="2" ry="2"></rect>
          <line x1="6" x2="6.01" y1="6" y2="6"></line>
          <line x1="6" x2="6.01" y1="18" y2="18"></line>
        </svg>)
    }
  },
  'load-balancer': {
    rpsCapacity: 150000,
    queueCapacity: 50000,
    failureRate: 0.01,
    retry: true,
    processingLatencyMs: 4,
    costPerHour: 150,
    color: '#f3e5f5',
    label: 'Load Balancer',
    layer: 'l4',
    style: {
      color: 'rgb(34 197 94)',
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg width={props.width} height={props.height} viewBox="0 0 24 24" fill="none"
             stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
             style={{ color: props.color }} aria-hidden>
          <rect width="16" height="16" x="4" y="4" rx="2"></rect>
          <rect width="6" height="6" x="9" y="9" rx="1"></rect>
          <path d="M15 2v2"></path>
          <path d="M15 20v2"></path>
          <path d="M2 15h2"></path>
          <path d="M2 9h2"></path>
          <path d="M20 15h2"></path>
          <path d="M20 9h2"></path>
          <path d="M9 2v2"></path>
          <path d="M9 20v2"></path>
        </svg>)
    }
  },
  cache: {
    rpsCapacity: 100000,
    queueCapacity: 50000,
    failureRate: 0.01,
    retry: true,
    processingLatencyMs: 1,
    costPerHour: 50,
    color: '#f1f8e9',
    label: 'Cache',
    style: {
      color: 'rgb(168 85 247)',
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg width={props.width} height={props.height} stroke="currentColor" fill="none" strokeWidth="2"
             strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden
             style={{ color: props.color }}>
        <rect width="20" height="8" x="2" y="2" rx="2" ry="2"></rect>
          <rect width="20" height="8" x="2" y="14" rx="2" ry="2"></rect>
          <line x1="6" x2="6.01" y1="6" y2="6"></line>
          <line x1="6" x2="6.01" y1="18" y2="18"></line>
        </svg>)
    }
  },
  nosql: {
    rpsCapacity: 1000,
    queueCapacity: 10000,
    failureRate: 0.02,
    retry: true,
    processingLatencyMs: 12,
    costPerHour: 120,
    color: '#ffe0b2',
    label: 'NoSQL DB',
    style: {
      color: 'rgb(168 85 247)',
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg width={props.width} height={props.height} stroke="currentColor" fill="none" strokeWidth="2"
             strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden
             style={{ color: props.color }}>
          <rect width="20" height="8" x="2" y="2" rx="2" ry="2"></rect>
          <rect width="20" height="8" x="2" y="14" rx="2" ry="2"></rect>
          <line x1="6" x2="6.01" y1="6" y2="6"></line>
          <line x1="6" x2="6.01" y1="18" y2="18"></line>
        </svg>)
    }
  },
};

export const DEFAULT_NODE = {
  rpsCapacity: 100,
  queueCapacity: 1000,
  failureRate: 0.01,
  retry: true,
  processingLatencyMs: 10,
  costPerHour: 0,
  color: '#eeeeee',
  label: 'Node',
};
