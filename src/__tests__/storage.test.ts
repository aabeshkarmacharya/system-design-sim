import { saveDiagram, loadLatestDiagram } from '../storage/db';

describe('IndexedDB storage', () => {
  it('saves and loads the latest diagram', async () => {
    const id1 = await saveDiagram({ nodes: [{ id: 'n1', position: { x: 0, y: 0 }, data: {} } as any], edges: [] });
    const id2 = await saveDiagram({ nodes: [{ id: 'n2', position: { x: 1, y: 1 }, data: {} } as any], edges: [] });
    expect(id2).toBeGreaterThan(id1);

    const latest = await loadLatestDiagram();
    expect(latest).not.toBeNull();
    expect(latest?.nodes[0].id).toBe('n2');
  });
});
