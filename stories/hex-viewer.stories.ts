import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/hex-viewer';
export default {
  title: 'Terminal/Hex Viewer',
  component: 't-hex-viewer',
  tags: ['autodocs'],
  args: guides['t-hex-viewer'].example.props,
  render: (args) =>
    html`<div style="max-width:48rem">
      <t-hex-viewer .bytes=${args.bytes} .offset=${args.offset}></t-hex-viewer>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Empty: StoryObj = { args: { bytes: [] } };
