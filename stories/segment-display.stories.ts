import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/segment-display';
export default {
  title: 'Instrumentation/Segment Display',
  component: 't-segment-display',
  tags: ['autodocs'],
  args: guides['t-segment-display'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-segment-display .label=${args.label} .value=${args.value}></t-segment-display>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Temperature: StoryObj = { args: { value: '-12.5', label: 'Temperature (°C)' } };
