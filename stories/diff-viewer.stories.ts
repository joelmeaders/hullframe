import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/diff-viewer';
export default {
  title: 'Terminal/Diff Viewer',
  component: 't-diff-viewer',
  tags: ['autodocs'],
  args: guides['t-diff-viewer'].example.props,
  render: (args) =>
    html`<div style="max-width:48rem">
      <t-diff-viewer
        .original=${args.original}
        .modified=${args.modified}
        .split=${args.split}
      ></t-diff-viewer>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Split: StoryObj = { args: { split: true } };
