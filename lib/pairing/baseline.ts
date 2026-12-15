import type { NodeAlphaInventory, NodeBetaInventory } from './contract.ts'

/**
 * Published hardware baseline shown to public visitors before pairing.
 * Telemetry that only a live node can report (battery, thermals, active model,
 * transport state) is deliberately null here so the page never implies it is live.
 */
export const PUBLISHED_BASELINE_DATE = '2026-12'

export const BETA_BASELINE: NodeBetaInventory = {
  label: 'Predator',
  cpu: 'Core Ultra 9 290HX Plus',
  ramGb: 15.4,
  wslCapGb: 8,
  gpu: 'RTX 5070 Ti Laptop',
  vramGb: 12,
  os: null,
}

export const ALPHA_BASELINE: NodeAlphaInventory = {
  device: 'Galaxy Z Fold 8',
  modelNumber: 'SM-F971U1',
  android: 'Android 17',
  transport: 'ADB',
  connected: null,
  batteryPct: null,
  batteryFloorPct: null,
  thermalC: null,
  thermalLimitC: null,
  activeModel: null,
}
