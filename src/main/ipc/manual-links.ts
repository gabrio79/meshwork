/** IPC handlers for manual topology link overrides. */
import { ipcMain } from 'electron';
import { CHANNEL } from '@shared/ipc/channels';
import type { ManualLinkInput } from '@shared/types/manual-links';
import type { ManualLinkStore } from '../manual-links';

const clean = (v: unknown, max: number): string | undefined => {
  if (typeof v !== 'string') return undefined;
  const s = v.trim().slice(0, max);
  return s || undefined;
};

export function registerManualLinks(store: ManualLinkStore): void {
  ipcMain.handle(CHANNEL.manualLinks.list, (_e, networkId: unknown) => store.list(String(networkId)));
  ipcMain.handle(CHANNEL.manualLinks.add, (_e, raw: unknown) => {
    const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
    const networkId = clean(obj.networkId, 120);
    const sourceId = clean(obj.sourceId, 200);
    const targetId = clean(obj.targetId, 200);
    if (!networkId || !sourceId || !targetId) throw new Error('Network, source, and target are required.');
    if (sourceId === targetId) throw new Error('Source and target must be different devices.');
    const input: ManualLinkInput = {
      networkId,
      sourceId,
      sourcePort: clean(obj.sourcePort, 60),
      targetId,
      targetPort: clean(obj.targetPort, 60),
      mode: obj.mode === 'hide' ? 'hide' : 'add',
      note: clean(obj.note, 200),
    };
    return store.add(input);
  });
  ipcMain.handle(CHANNEL.manualLinks.remove, (_e, id: unknown) => store.remove(String(id)));
  ipcMain.handle(CHANNEL.manualLinks.clear, (_e, networkId: unknown) => store.clear(String(networkId)));
}
