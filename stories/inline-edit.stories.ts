import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/inline-edit';
export default {
  title: 'Interaction/Inline Edit',
  component: 't-inline-edit',
  tags: ['autodocs'],
  args: { ...guides['t-inline-edit'].example.props, disabled: false },
  render: (args) =>
    html`<div style="max-width:26rem">
      <t-inline-edit
        .label=${args.label}
        .value=${args.value}
        .required=${args.required}
        .disabled=${args.disabled}
      ></t-inline-edit>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
