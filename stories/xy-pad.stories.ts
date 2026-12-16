import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/xy-pad';
export default {
  title: 'Interaction/XY Pad',
  component: 't-xy-pad',
  tags: ['autodocs'],
  args: { ...guides['t-xy-pad'].example.props, disabled: false },
  render: (args) =>
    html`<div style="max-width:26rem">
      <t-xy-pad
        .label=${args.label}
        .x=${args.x}
        .y=${args.y}
        .disabled=${args.disabled}
      ></t-xy-pad>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
