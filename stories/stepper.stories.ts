import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/stepper';
export default {
  title: 'Interaction/Stepper',
  component: 't-stepper',
  tags: ['autodocs'],
  args: { ...guides['t-stepper'].example.props, disabled: false },
  render: (args) =>
    html`<div style="max-width:26rem">
      <t-stepper
        .label=${args.label}
        .name=${args.name}
        .value=${args.value}
        .min=${args.min}
        .max=${args.max}
        .step=${args.step}
        .disabled=${args.disabled}
        .help=${args.help}
        .error=${args.error}
        .invalid=${args.invalid}
        .required=${args.required}
      ></t-stepper>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
