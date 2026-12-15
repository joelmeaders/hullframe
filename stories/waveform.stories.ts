import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/waveform';
export default {
  title: 'Instrumentation/Waveform',
  component: 't-waveform',
  tags: ['autodocs'],
  args: guides['t-waveform'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-waveform .label=${args.label} .samples=${args.samples} .rate=${args.rate}></t-waveform>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
