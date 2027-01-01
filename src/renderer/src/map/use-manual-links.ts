/** React hook loading and mutating manual topology link overrides for the active network. */
import { useCallback, useEffect, useState } from 'react';
import type { ManualLink, ManualLinkInput } from '@shared/types/manual-links';
import { cleanError, useStore } from '../store';

export function useManualLinks(networkId?: string) {
  const toast = useStore((s) => s.toast);
  const [links, setLinks] = useState<ManualLink[]>([]);

  useEffect(() => {
    if (!networkId) {
      setLinks([]);
      return;
    }
    let alive = true;
    window.api.manualLinks.list(networkId).then(
      (rows) => alive && setLinks(rows),
      (err: unknown) => alive && toast('error', cleanError(err)),
    );
    return () => {
      alive = false;
    };
  }, [networkId, toast]);

  const addLink = useCallback(
    async (input: ManualLinkInput) => {
      try {
        const created = await window.api.manualLinks.add(input);
        setLinks((prev) => [...prev, created]);
      } catch (err) {
        toast('error', cleanError(err));
      }
    },
    [toast],
  );

  const removeLink = useCallback(
    async (id: string) => {
      try {
        await window.api.manualLinks.remove(id);
        setLinks((prev) => prev.filter((l) => l.id !== id));
      } catch (err) {
        toast('error', cleanError(err));
      }
    },
    [toast],
  );

  const clearLinks = useCallback(async () => {
    if (!networkId) return;
    try {
      await window.api.manualLinks.clear(networkId);
      setLinks([]);
    } catch (err) {
      toast('error', cleanError(err));
    }
  }, [networkId, toast]);

  return { manualLinks: links, addManualLink: addLink, removeManualLink: removeLink, clearManualLinks: clearLinks };
}
