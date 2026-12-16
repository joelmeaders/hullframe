import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/json-viewer';
export default {
  title: 'Terminal/JSON Viewer',
  component: 't-json-viewer',
  tags: ['autodocs'],
  args: guides['t-json-viewer'].example.props,
  render: (args) =>
    html`<div style="max-width:48rem"><t-json-viewer .data=${args.data}></t-json-viewer></div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Empty: StoryObj = { args: { data: {} } };
