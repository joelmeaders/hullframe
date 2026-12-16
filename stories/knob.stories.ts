import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/knob';
export default {
  title: 'Interaction/Knob',
  component: 't-knob',
  tags: ['autodocs'],
  args: { ...guides['t-knob'].example.props, disabled: false },
  render: (args) =>
    html`<div style="max-width:26rem">
      <t-knob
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
      ></t-knob>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
export const Continuous: StoryObj = { args: { step: 'any' } };
