import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/ascii-art';
export default {
  title: 'Terminal/ASCII Art',
  component: 't-ascii-art',
  tags: ['autodocs'],
  args: guides['t-ascii-art'].example.props,
  render: (args) =>
    html`<div style="max-width:48rem">
      <t-ascii-art .description=${args.description} .art=${args.art}></t-ascii-art>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
