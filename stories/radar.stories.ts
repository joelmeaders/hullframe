import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/radar';
export default {
  title: 'Instrumentation/Radar',
  component: 't-radar',
  tags: ['autodocs'],
  args: guides['t-radar'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-radar .label=${args.label} .points=${args.points} .value=${args.value}></t-radar>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Empty: StoryObj = { args: { points: [] } };
