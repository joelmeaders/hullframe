import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/toggle-button';
export default {
  title: 'Interaction/Toggle Button',
  component: 't-toggle-button',
  tags: ['autodocs'],
  args: { ...guides['t-toggle-button'].example.props, disabled: false },
  render: (args) =>
    html`<div style="max-width:26rem">
      <t-toggle-button
        .label=${args.label}
        .pressed=${args.pressed}
        .disabled=${args.disabled}
      ></t-toggle-button>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
