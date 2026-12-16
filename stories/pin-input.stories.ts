import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/pin-input';
export default {
  title: 'Interaction/PIN Input',
  component: 't-pin-input',
  tags: ['autodocs'],
  args: { ...guides['t-pin-input'].example.props, disabled: false },
  render: (args) =>
    html`<div style="max-width:26rem">
      <t-pin-input
        .label=${args.label}
        .name=${args.name}
        .length=${args.length}
        .value=${args.value}
        .required=${args.required}
        .disabled=${args.disabled}
        .help=${args.help}
        .error=${args.error}
        .invalid=${args.invalid}
        .masked=${args.masked}
      ></t-pin-input>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
export const Masked: StoryObj = { args: { masked: true } };
