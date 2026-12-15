import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/line-chart';
export default {
  title: 'Instrumentation/Line Chart',
  component: 't-line-chart',
  tags: ['autodocs'],
  args: guides['t-line-chart'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-line-chart
        .label=${args.label}
        .series=${args.series}
        .labels=${args.labels}
      ></t-line-chart>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Empty: StoryObj = { args: { series: [] } };
