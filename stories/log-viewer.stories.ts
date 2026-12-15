import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/log-viewer';
export default {
  title: 'Terminal/Log Viewer',
  component: 't-log-viewer',
  tags: ['autodocs'],
  args: guides['t-log-viewer'].example.props,
  render: (args) =>
    html`<div style="max-width:48rem">
      <t-log-viewer
        .label=${args.label}
        .entries=${args.entries}
        .follow=${args.follow}
      ></t-log-viewer>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Empty: StoryObj = { args: { entries: [] } };
