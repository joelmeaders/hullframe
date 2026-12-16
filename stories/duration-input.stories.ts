import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/duration-input';
export default {
  title: 'Interaction/Duration Input',
  component: 't-duration-input',
  tags: ['autodocs'],
  args: { ...guides['t-duration-input'].example.props, disabled: false },
  render: (args) =>
    html`<div style="max-width:26rem">
      <t-duration-input
        .label=${args.label}
        .name=${args.name}
        .value=${args.value}
        .disabled=${args.disabled}
        .help=${args.help}
        .error=${args.error}
        .invalid=${args.invalid}
        .required=${args.required}
      ></t-duration-input>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
export const Invalid: StoryObj = { args: { error: 'Enter a duration.', invalid: true, value: '' } };
