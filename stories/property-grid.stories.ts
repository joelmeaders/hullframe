import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/property-grid';
export default {
  title: 'Productivity/Property Grid',
  component: 't-property-grid',
  tags: ['autodocs'],
  args: guides['t-property-grid'].example.props,
  render: (args) =>
    html`<div style="max-width:64rem">
      <t-property-grid .label=${args.label} .fields=${args.fields}></t-property-grid>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Empty: StoryObj = { args: { fields: [] } };
