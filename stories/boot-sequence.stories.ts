import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/boot-sequence';
export default {
  title: 'Terminal/Boot Sequence',
  component: 't-boot-sequence',
  tags: ['autodocs'],
  args: guides['t-boot-sequence'].example.props,
  render: (args) =>
    html`<div style="max-width:48rem">
      <t-boot-sequence
        .label=${args.label}
        .messages=${args.messages}
        .interval=${args.interval}
      ></t-boot-sequence>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Complete: StoryObj = { args: { interval: 0 } };
