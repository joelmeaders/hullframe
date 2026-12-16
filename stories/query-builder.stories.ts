import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/query-builder';
export default {
  title: 'Productivity/Query Builder',
  component: 't-query-builder',
  tags: ['autodocs'],
  args: guides['t-query-builder'].example.props,
  render: (args) =>
    html`<div style="max-width:64rem">
      <t-query-builder .fields=${args.fields} .rules=${args.rules}></t-query-builder>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Empty: StoryObj = { args: { fields: [] } };
