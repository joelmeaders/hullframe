import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/resource-monitor';
export default {
  title: 'Instrumentation/Resource Monitor',
  component: 't-resource-monitor',
  tags: ['autodocs'],
  args: guides['t-resource-monitor'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-resource-monitor .label=${args.label} .resources=${args.resources}></t-resource-monitor>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
