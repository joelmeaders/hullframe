import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/histogram';
export default {
  title: 'Instrumentation/Histogram',
  component: 't-histogram',
  tags: ['autodocs'],
  args: guides['t-histogram'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-histogram .label=${args.label} .values=${args.values} .bins=${args.bins}></t-histogram>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
