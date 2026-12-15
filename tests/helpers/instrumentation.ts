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
