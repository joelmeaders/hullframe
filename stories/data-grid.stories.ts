import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/data-grid';
export default {
  title: 'Productivity/Data Grid',
  component: 't-data-grid',
  tags: ['autodocs'],
  args: guides['t-data-grid'].example.props,
  render: (args) =>
    html`<div style="max-width:64rem">
      <t-data-grid .label=${args.label} .columns=${args.columns} .rows=${args.rows}></t-data-grid>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Paged: StoryObj = {
  args: {
    rows: Array.from({ length: 100 }, (_, i) => ({
      id: String(i + 1),
      task: 'Relay ' + (i + 1),
      team: i % 2 ? 'Research' : 'Ops',
      hours: i,
    })),
  },
};
