import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/network-graph';
export default {
  title: 'Instrumentation/Network Graph',
  component: 't-network-graph',
  tags: ['autodocs'],
  args: guides['t-network-graph'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-network-graph .label=${args.label} .nodes=${args.nodes}></t-network-graph>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
