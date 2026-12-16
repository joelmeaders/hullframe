import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/slide-confirm';
export default {
  title: 'Interaction/Slide Confirm',
  component: 't-slide-confirm',
  tags: ['autodocs'],
  args: { ...guides['t-slide-confirm'].example.props, disabled: false },
  render: (args) =>
    html`<div style="max-width:26rem">
      <t-slide-confirm .label=${args.label} .disabled=${args.disabled}></t-slide-confirm>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
