import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/indicator';
export default {
  title: 'Instrumentation/Indicator',
  component: 't-indicator',
  tags: ['autodocs'],
  args: guides['t-indicator'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-indicator .label=${args.label} .state=${args.state} .message=${args.message}></t-indicator>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Warning: StoryObj = { args: { state: 'warning', message: 'Degraded' } };
export const Offline: StoryObj = { args: { state: 'danger', message: 'Offline' } };
