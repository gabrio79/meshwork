/** Collapsible side-panel section for managing non-destructive manual link overrides. */
import { useMemo, useState } from 'react';
import { EyeOff, Link2, RotateCcw, Trash2 } from 'lucide-react';
import type { ManualLink, ManualLinkInput, ManualLinkMode } from '@shared/types/manual-links';
import type { MapNode, Topology } from '../map-model';
import { useI18n } from '../i18n';
import { MapSection } from './MapSection';
import type { Sections } from './SidePanel';
import type { ViewPrefs } from './prefs';

interface ManualLinksProps extends Sections {
  networkId: string;
  topo: Topology;
  prefs: ViewPrefs;
  updatePrefs: (patch: Partial<ViewPrefs>) => void;
  links: ManualLink[];
  onAdd: (input: ManualLinkInput) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
  onClear: () => Promise<void>;
}

const nodeLabel = (n: MapNode): string => n.label ?? n.ip ?? n.id;

export function ManualLinksSection({ sections, toggleSection, networkId, topo, prefs, updatePrefs, links, onAdd, onRemove, onClear }: ManualLinksProps) {
  const { t } = useI18n();
  const [sourceId, setSourceId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [sourcePort, setSourcePort] = useState('');
  const [targetPort, setTargetPort] = useState('');
  const [mode, setMode] = useState<ManualLinkMode>('add');

  const choices = useMemo(
    () => topo.nodes.filter((n) => n.kind === 'device' || n.kind === 'gateway').sort((a, b) => nodeLabel(a).localeCompare(nodeLabel(b))),
    [topo.nodes],
  );
  const labelById = useMemo(() => new Map(choices.map((n) => [n.id, nodeLabel(n)])), [choices]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceId || !targetId || sourceId === targetId) return;
    await onAdd({ networkId, sourceId, sourcePort: sourcePort.trim() || undefined, targetId, targetPort: targetPort.trim() || undefined, mode });
    setSourcePort('');
    setTargetPort('');
  };

  return (
    <MapSection id="manual" title={`${t('map.manualTitle')}${links.length ? ` (${links.length})` : ''}`} open={sections} onToggle={toggleSection}>
      <label className="map-check" style={{ marginBottom: 8 }}>
        <input type="checkbox" checked={prefs.showManual !== false} onChange={(e) => updatePrefs({ showManual: e.target.checked })} /> {t('map.manualToggle')}
      </label>

      <form onSubmit={(e) => void submit(e)} style={{ display: 'grid', gap: 6, marginBottom: 10 }}>
        <select className="select" value={mode} onChange={(e) => setMode(e.target.value as ManualLinkMode)} aria-label={t('map.manualMode')}>
          <option value="add">{t('map.manualAddMode')}</option>
          <option value="hide">{t('map.manualHideMode')}</option>
        </select>
        <select className="select" value={sourceId} onChange={(e) => setSourceId(e.target.value)} aria-label={t('map.manualSource')}>
          <option value="">{t('map.manualSource')}…</option>
          {choices.map((n) => (
            <option key={n.id} value={n.id}>
              {nodeLabel(n)}
            </option>
          ))}
        </select>
        {mode === 'add' && (
          <input className="input" style={{ padding: '4px 8px', height: 26, fontSize: 12 }} value={sourcePort} onChange={(e) => setSourcePort(e.target.value)} placeholder={t('map.manualSourcePort')} />
        )}
        <select className="select" value={targetId} onChange={(e) => setTargetId(e.target.value)} aria-label={t('map.manualTarget')}>
          <option value="">{t('map.manualTarget')}…</option>
          {choices.map((n) => (
            <option key={n.id} value={n.id}>
              {nodeLabel(n)}
            </option>
          ))}
        </select>
        {mode === 'add' && (
          <input className="input" style={{ padding: '4px 8px', height: 26, fontSize: 12 }} value={targetPort} onChange={(e) => setTargetPort(e.target.value)} placeholder={t('map.manualTargetPort')} />
        )}
        <button className="btn sm primary" type="submit" disabled={!sourceId || !targetId || sourceId === targetId}>
          {mode === 'add' ? <Link2 className="icon" /> : <EyeOff className="icon" />} {mode === 'add' ? t('map.manualSaveAdd') : t('map.manualSaveHide')}
        </button>
      </form>

      {links.length === 0 ? (
        <p className="map-hint">{t('map.manualEmpty')}</p>
      ) : (
        <div style={{ display: 'grid', gap: 4 }}>
          {links.map((l) => (
            <div key={l.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5 }}>
              <span className="muted">{l.mode === 'hide' ? '⊘' : '●'}</span>
              <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {labelById.get(l.sourceId) ?? l.sourceId}
                {l.sourcePort ? ` (${l.sourcePort})` : ''} → {labelById.get(l.targetId) ?? l.targetId}
                {l.targetPort ? ` (${l.targetPort})` : ''}
              </span>
              <button className="icon-btn" title={t('common.delete')} aria-label={t('common.delete')} onClick={() => void onRemove(l.id)}>
                <Trash2 className="icon" />
              </button>
            </div>
          ))}
          <button className="btn sm ghost" style={{ marginTop: 6 }} onClick={() => void onClear()}>
            <RotateCcw className="icon" /> {t('map.manualReset')}
          </button>
        </div>
      )}
    </MapSection>
  );
}
