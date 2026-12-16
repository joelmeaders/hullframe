import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/typewriter';
export default {
  title: 'Terminal/Typewriter',
  component: 't-typewriter',
  tags: ['autodocs'],
  args: guides['t-typewriter'].example.props,
  render: (args) =>
    html`<div style="max-width:48rem">
      <t-typewriter .text=${args.text} .speed=${args.speed}></t-typewriter>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Complete: StoryObj = { args: { speed: 0 } };
