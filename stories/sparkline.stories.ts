import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/sparkline';
export default {
  title: 'Instrumentation/Sparkline',
  component: 't-sparkline',
  tags: ['autodocs'],
  args: guides['t-sparkline'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-sparkline
        .label=${args.label}
        .values=${args.values}
        .threshold=${args.threshold}
      ></t-sparkline>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
