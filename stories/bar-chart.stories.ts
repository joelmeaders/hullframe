import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/bar-chart';
export default {
  title: 'Instrumentation/Bar Chart',
  component: 't-bar-chart',
  tags: ['autodocs'],
  args: guides['t-bar-chart'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-bar-chart
        .label=${args.label}
        .series=${args.series}
        .labels=${args.labels}
        .horizontal=${args.horizontal}
        .stacked=${args.stacked}
      ></t-bar-chart>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Horizontal: StoryObj = { args: { horizontal: true } };
export const Stacked: StoryObj = { args: { stacked: true } };
