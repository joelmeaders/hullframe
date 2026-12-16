import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/file-explorer';
export default {
  title: 'Productivity/File Explorer',
  component: 't-file-explorer',
  tags: ['autodocs'],
  args: guides['t-file-explorer'].example.props,
  render: (args) =>
    html`<div style="max-width:64rem">
      <t-file-explorer .items=${args.items} .view=${args.view}></t-file-explorer>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Tiles: StoryObj = { args: { view: 'tiles' } };
