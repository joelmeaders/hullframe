import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/stat';
export default {
  title: 'Instrumentation/Stat',
  component: 't-stat',
  tags: ['autodocs'],
  args: guides['t-stat'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-stat
        .label=${args.label}
        .value=${args.value}
        .previous=${args.previous}
        .unit=${args.unit}
        .history=${args.history}
      ></t-stat>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
