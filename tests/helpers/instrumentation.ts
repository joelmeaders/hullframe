import { guides } from '../../.storybook/docs/catalog';
export const instruments = (
  [
    't-sparkline',
    't-line-chart',
    't-bar-chart',
    't-area-chart',
    't-donut-chart',
    't-histogram',
    't-heatmap',
    't-network-graph',
    't-gauge',
    't-stat',
    't-radar',
    't-waveform',
    't-segment-display',
    't-dot-matrix',
    't-indicator',
    't-signal-strength',
    't-resource-monitor',
    't-event-stream',
  ] as const
).map((tag) => ({ tag, props: guides[tag].example.props }));
export const terminals = (
  [
    't-terminal',
    't-command-input',
    't-log-viewer',
    't-code-block',
    't-diff-viewer',
    't-json-viewer',
    't-hex-viewer',
    't-ascii-art',
    't-boot-sequence',
    't-typewriter',
    't-keyboard-shortcut',
    't-connection-status',
  ] as const
).map((tag) => ({ tag, props: guides[tag].example.props }));

export const interactions = (
  [
    't-dial',
    't-knob',
    't-fader',
    't-joystick',
    't-xy-pad',
    't-toggle-button',
    't-toggle-group',
    't-slide-confirm',
    't-stepper',
    't-hotkey-input',
    't-pin-input',
    't-duration-input',
    't-unit-input',
    't-inline-edit',
    't-drag-drop',
  ] as const
).map((tag) => ({ tag, props: guides[tag].example.props }));
export const productivity = (
  [
    't-data-grid',
    't-virtual-list',
    't-file-explorer',
    't-drop-zone',
    't-kanban',
    't-scheduler',
    't-gantt',
    't-filter-builder',
    't-property-grid',
    't-transfer-list',
    't-wizard',
    't-query-builder',
    't-inspector',
  ] as const
).map((tag) => ({ tag, props: guides[tag].example.props }));
