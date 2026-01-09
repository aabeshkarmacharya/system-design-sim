import '@testing-library/jest-dom';

// Polyfill IndexedDB for tests (used by storage/db.ts)
import { indexedDB as fakeIndexedDB, IDBKeyRange } from 'fake-indexeddb';
// @ts-ignore
if (!(globalThis as any).indexedDB) {
  // @ts-ignore
  (globalThis as any).indexedDB = fakeIndexedDB;
  // @ts-ignore
  (globalThis as any).IDBKeyRange = IDBKeyRange;
}

// Basic DragEvent polyfill for jsdom to support DnD in tests
// jsdom doesn't implement DragEvent; ReactFlow's DnD relies on it.
// @ts-ignore
if (!(globalThis as any).DragEvent) {
  // Minimal polyfill that carries dataTransfer and pointer coordinates
  class DragEventPolyfill extends Event {
    dataTransfer: DataTransfer | null;
    constructor(type: string, eventInitDict: any = {}) {
      super(type, {
        bubbles: Boolean(eventInitDict?.bubbles),
        cancelable: Boolean(eventInitDict?.cancelable),
        composed: Boolean(eventInitDict?.composed),
      });
      this.dataTransfer = eventInitDict.dataTransfer ?? null;
      const props = ['clientX', 'clientY', 'pageX', 'pageY', 'screenX', 'screenY'];
      for (const p of props) {
        if (p in (eventInitDict || {})) {
          // Define as read-only like real Event fields
          Object.defineProperty(this, p, {
            value: eventInitDict[p],
            writable: false,
            configurable: true,
            enumerable: true,
          });
        }
      }
    }
  }
  // @ts-ignore
  (globalThis as any).DragEvent = DragEventPolyfill as unknown as DragEvent;
}

// Minimal ResizeObserver mock for ReactFlow
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
// @ts-ignore
if (!(globalThis as any).ResizeObserver) {
  // @ts-ignore
  (globalThis as any).ResizeObserver = ResizeObserverMock;
}

// Silence console errors from React strict mode during tests
const origError = console.error;
console.error = (...args: unknown[]) => {
  const msg = String(args[0] ?? '');
  if (
    msg.includes('Warning: An update to') ||
    msg.includes('Not implemented: window.scrollTo')
  ) {
    return;
  }
  origError(...args as []);
};
