import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/event-stream';
export default {
  title: 'Instrumentation/Event Stream',
  component: 't-event-stream',
  tags: ['autodocs'],
  args: guides['t-event-stream'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-event-stream
        .label=${args.label}
        .events=${args.events}
        .limit=${args.limit}
      ></t-event-stream>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Empty: StoryObj = { args: { events: [] } };
