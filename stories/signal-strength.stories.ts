import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/signal-strength';
export default {
  title: 'Instrumentation/Signal Strength',
  component: 't-signal-strength',
  tags: ['autodocs'],
  args: guides['t-signal-strength'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-signal-strength .label=${args.label} .value=${args.value}></t-signal-strength>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Offline: StoryObj = { args: { value: 0 } };
export const Weak: StoryObj = { args: { value: 20 } };
