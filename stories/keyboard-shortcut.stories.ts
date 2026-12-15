import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/keyboard-shortcut';
export default {
  title: 'Terminal/Keyboard Shortcut',
  component: 't-keyboard-shortcut',
  tags: ['autodocs'],
  args: guides['t-keyboard-shortcut'].example.props,
  render: (args) =>
    html`<div style="max-width:48rem">
      <t-keyboard-shortcut .keys=${args.keys} .platform=${args.platform}></t-keyboard-shortcut>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Mac: StoryObj = { args: { platform: 'mac' } };
export const PC: StoryObj = { args: { platform: 'pc' } };
