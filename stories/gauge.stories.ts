import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/gauge';
export default {
  title: 'Instrumentation/Gauge',
  component: 't-gauge',
  tags: ['autodocs'],
  args: guides['t-gauge'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-gauge
        .label=${args.label}
        .value=${args.value}
        .unit=${args.unit}
        .variant=${args.variant}
      ></t-gauge>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Circle: StoryObj = { args: { variant: 'circle' } };
export const Needle: StoryObj = { args: { variant: 'needle' } };
export const Segmented: StoryObj = { args: { variant: 'segmented' } };
