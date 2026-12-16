import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/inspector';
export default {
  title: 'Productivity/Inspector',
  component: 't-inspector',
  tags: ['autodocs'],
  args: guides['t-inspector'].example.props,
  render: (args) =>
    html`<div style="max-width:64rem"><t-inspector .groups=${args.groups}></t-inspector></div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Empty: StoryObj = { args: { groups: [] } };
