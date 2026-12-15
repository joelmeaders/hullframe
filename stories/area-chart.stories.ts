import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/area-chart';
export default {
  title: 'Instrumentation/Area Chart',
  component: 't-area-chart',
  tags: ['autodocs'],
  args: guides['t-area-chart'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-area-chart
        .label=${args.label}
        .series=${args.series}
        .stacked=${args.stacked}
      ></t-area-chart>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Overlay: StoryObj = { args: { stacked: false } };
