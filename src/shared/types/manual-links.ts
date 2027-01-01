/** User-defined topology overrides layered on top of automatic SNMP/FDB discovery. */
export type ManualLinkMode = 'add' | 'hide';

export interface ManualLink {
  id: string;
  networkId: string;
  sourceId: string;
  sourcePort?: string;
  targetId: string;
  targetPort?: string;
  mode: ManualLinkMode;
  note?: string;
  createdAt: string;
}

export interface ManualLinkInput {
  networkId: string;
  sourceId: string;
  sourcePort?: string;
  targetId: string;
  targetPort?: string;
  mode: ManualLinkMode;
  note?: string;
}
