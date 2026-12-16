import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/connection-status';
export default {
  title: 'Terminal/Connection Status',
  component: 't-connection-status',
  tags: ['autodocs'],
  args: guides['t-connection-status'].example.props,
  render: (args) =>
    html`<div style="max-width:48rem">
      <t-connection-status
        .label=${args.label}
        .state=${args.state}
        .attempt=${args.attempt}
      ></t-connection-status>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Connected: StoryObj = { args: { state: 'connected', attempt: 0 } };
export const Connecting: StoryObj = { args: { state: 'connecting' } };
export const Degraded: StoryObj = { args: { state: 'degraded' } };
export const Reconnecting: StoryObj = { args: { state: 'reconnecting' } };
