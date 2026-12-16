import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/wizard';
export default {
  title: 'Productivity/Wizard',
  component: 't-wizard',
  tags: ['autodocs'],
  args: guides['t-wizard'].example.props,
  render: (args) =>
    html`<div style="max-width:64rem"><t-wizard .steps=${args.steps}></t-wizard></div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Empty: StoryObj = { args: { steps: [] } };
