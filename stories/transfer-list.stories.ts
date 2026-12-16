import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/transfer-list';
export default {
  title: 'Productivity/Transfer List',
  component: 't-transfer-list',
  tags: ['autodocs'],
  args: guides['t-transfer-list'].example.props,
  render: (args) =>
    html`<div style="max-width:64rem">
      <t-transfer-list .items=${args.items} .values=${args.values}></t-transfer-list>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Empty: StoryObj = { args: { items: [] } };
