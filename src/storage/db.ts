// Minimal IndexedDB helper for storing diagrams offline
import type { Edge, Node } from '@xyflow/react';

const DB_NAME = 'system-design-simulator';
const DB_VERSION = 1;
const STORE = 'diagrams';

export type Diagram = { id?: number; createdAt: number; nodes: Node[]; edges: Edge[] };

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveDiagram(d: { nodes: Node[]; edges: Edge[] }): Promise<number> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    const toSave: Diagram = { createdAt: Date.now(), nodes: d.nodes, edges: d.edges };
    const req = store.add(toSave);
    req.onsuccess = () => resolve(req.result as number);
    req.onerror = () => reject(req.error);
  });
}

export async function loadLatestDiagram(): Promise<Diagram | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const store = tx.objectStore(STORE);
    // Since we used autoIncrement id, iterate to get the last
    const req = store.openCursor(null, 'prev');
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        resolve(cursor.value as Diagram);
      } else {
        resolve(null);
      }
    };
    req.onerror = () => reject(req.error);
  });
}
