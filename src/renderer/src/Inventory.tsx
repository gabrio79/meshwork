/** The Network Inventory page: every device kept across scans, as a list that can be searched, filtered and sorted, with the details of one beside it. */
import { Layers } from 'lucide-react';
import { cleanError, useStore } from './store';
import { NetworkStrip } from './Networks';
import { EmptyState } from './ui';
import { Detail } from './device/Detail';
import { InventoryFilters, InventoryHeader, InventoryTable, NoDevices } from './inventory/InventoryParts';
import { useInventoryList } from './inventory/use-inventory-list';

export function Inventory() {
  const selectedId = useStore((s) => s.selectedId);
  const select = useStore((s) => s.select);
  const load = useStore((s) => s.load);
  const toast = useStore((s) => s.toast);
  const list = useInventoryList();
  const { everything, all, rows, network } = list;

  // A device from another network stays selected in the store but is not shown here.
  const selected = selectedId ? all.find((a) => a.id === selectedId) : undefined;

  const exportCsv = async () => {
    try {
      const path = await window.api.inventory.exportCsv(rows.map((r) => r.id));
      if (path) toast('success', `Exported ${rows.length} devices to ${path}`);
    } catch (err) {
      toast('error', cleanError(err));
    }
  };

  const importFile = async () => {
    try {
      const summary = await window.api.inventory.importFile(network?.id);
      if (!summary) return;
      await load();
      const parts = [`${summary.updated} updated`, `${summary.created} created`];
      if (summary.skipped) parts.push(`${summary.skipped} skipped`);
      if (summary.errors) parts.push(`${summary.errors} invalid`);
      toast('success', `Imported ${summary.format.toUpperCase()}: ${parts.join(', ')}`);
    } catch (err) {
      toast('error', cleanError(err));
    }
  };

  if (everything.length === 0) return <NoDevices onImport={importFile} />;

  return (
    <div className="inv">
      <div className="inv-main">
        <InventoryHeader list={list} exportCsv={exportCsv} importFile={importFile} />
        <NetworkStrip assets={everything} />
        <InventoryFilters list={list} />
        <InventoryTable list={list} selectedId={selectedId} select={select} />
      </div>
      {selected ? (
        <Detail asset={selected} />
      ) : (
        <aside className="detail">
          <EmptyState icon={Layers} title="Select a device">
            Pick a row to see its details, risks and actions.
          </EmptyState>
        </aside>
      )}
    </div>
  );
}
