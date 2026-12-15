import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/donut-chart';
export default {
  title: 'Instrumentation/Donut Chart',
  component: 't-donut-chart',
  tags: ['autodocs'],
  args: guides['t-donut-chart'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-donut-chart
        .label=${args.label}
        .items=${args.items}
        .center=${args.center}
      ></t-donut-chart>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
