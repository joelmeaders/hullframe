import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/virtual-list';
export default {
  title: 'Productivity/Virtual List',
  component: 't-virtual-list',
  tags: ['autodocs'],
  args: guides['t-virtual-list'].example.props,
  render: (args) =>
    html`<div style="max-width:64rem">
      <t-virtual-list .label=${args.label} .items=${args.items}></t-virtual-list>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Large: StoryObj = {
  args: { items: Array.from({ length: 10000 }, (_, i) => 'Entry ' + (i + 1)) },
};
