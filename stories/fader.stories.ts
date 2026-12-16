import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/fader';
export default {
  title: 'Interaction/Fader',
  component: 't-fader',
  tags: ['autodocs'],
  args: { ...guides['t-fader'].example.props, disabled: false },
  render: (args) =>
    html`<div style="max-width:26rem">
      <t-fader
        .label=${args.label}
        .name=${args.name}
        .value=${args.value}
        .vertical=${args.vertical}
        .disabled=${args.disabled}
        .help=${args.help}
        .error=${args.error}
        .invalid=${args.invalid}
        .required=${args.required}
      ></t-fader>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
export const Vertical: StoryObj = { args: { vertical: true } };
