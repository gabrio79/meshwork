/** SQLite persistence for user-defined manual topology links and hidden automatic links. */
import type { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import type { ManualLink, ManualLinkInput, ManualLinkMode } from '@shared/types/manual-links';

interface ManualLinkRow {
  id: string;
  network_id: string;
  source_id: string;
  source_port: string | null;
  target_id: string;
  target_port: string | null;
  mode: string;
  note: string | null;
  created_at: string;
}

function toManualLink(r: ManualLinkRow): ManualLink {
  return {
    id: r.id,
    networkId: r.network_id,
    sourceId: r.source_id,
    sourcePort: r.source_port ?? undefined,
    targetId: r.target_id,
    targetPort: r.target_port ?? undefined,
    mode: r.mode === 'hide' ? 'hide' : 'add',
    note: r.note ?? undefined,
    createdAt: r.created_at,
  };
}

export class ManualLinkStore {
  constructor(private db: DatabaseSync) {}

  list(networkId: string): ManualLink[] {
    const rows = this.db
      .prepare('select * from manual_links where network_id = ? order by created_at asc')
      .all(networkId) as unknown as ManualLinkRow[];
    return rows.map(toManualLink);
  }

  add(input: ManualLinkInput): ManualLink {
    const id = randomUUID();
    const now = new Date().toISOString();
    const mode: ManualLinkMode = input.mode === 'hide' ? 'hide' : 'add';
    this.db
      .prepare(
        `insert into manual_links (id, network_id, source_id, source_port, target_id, target_port, mode, note, created_at)
         values (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        id,
        input.networkId,
        input.sourceId,
        input.sourcePort ?? null,
        input.targetId,
        input.targetPort ?? null,
        mode,
        input.note ?? null,
        now,
      );
    const row = this.db.prepare('select * from manual_links where id = ?').get(id) as unknown as ManualLinkRow;
    return toManualLink(row);
  }

  remove(id: string): void {
    this.db.prepare('delete from manual_links where id = ?').run(id);
  }

  clear(networkId: string): void {
    this.db.prepare('delete from manual_links where network_id = ?').run(networkId);
  }
}
