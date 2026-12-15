import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/heatmap';
export default {
  title: 'Instrumentation/Heatmap',
  component: 't-heatmap',
  tags: ['autodocs'],
  args: guides['t-heatmap'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-heatmap .label=${args.label} .columns=${args.columns} .cells=${args.cells}></t-heatmap>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
