import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/toggle-group';
export default {
  title: 'Interaction/Toggle Group',
  component: 't-toggle-group',
  tags: ['autodocs'],
  args: { ...guides['t-toggle-group'].example.props, disabled: false },
  render: (args) =>
    html`<div style="max-width:26rem">
      <t-toggle-group
        .label=${args.label}
        .multiple=${args.multiple}
        .options=${args.options}
        .values=${args.values}
        .disabled=${args.disabled}
      ></t-toggle-group>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
export const Exclusive: StoryObj = { args: { multiple: false } };
