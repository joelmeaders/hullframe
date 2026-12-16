import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/unit-input';
export default {
  title: 'Interaction/Unit Input',
  component: 't-unit-input',
  tags: ['autodocs'],
  args: { ...guides['t-unit-input'].example.props, disabled: false },
  render: (args) =>
    html`<div style="max-width:26rem">
      <t-unit-input
        .label=${args.label}
        .name=${args.name}
        .value=${args.value}
        .unit=${args.unit}
        .units=${args.units}
        .disabled=${args.disabled}
        .help=${args.help}
        .error=${args.error}
        .invalid=${args.invalid}
        .required=${args.required}
      ></t-unit-input>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
