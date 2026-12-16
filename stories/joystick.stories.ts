import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/joystick';
export default {
  title: 'Interaction/Joystick',
  component: 't-joystick',
  tags: ['autodocs'],
  args: { ...guides['t-joystick'].example.props, disabled: false },
  render: (args) =>
    html`<div style="max-width:26rem">
      <t-joystick
        .label=${args.label}
        .x=${args.x}
        .y=${args.y}
        .autoCenter=${args.autoCenter}
        .disabled=${args.disabled}
      ></t-joystick>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
export const Persistent: StoryObj = { args: { autoCenter: false } };
