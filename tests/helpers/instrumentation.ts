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
