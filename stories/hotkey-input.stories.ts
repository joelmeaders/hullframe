import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/hotkey-input';
export default {
  title: 'Interaction/Hotkey Input',
  component: 't-hotkey-input',
  tags: ['autodocs'],
  args: {
    ...guides['t-hotkey-input'].example.props,
    disabled: false,
    help: 'Press a combination. Alt+P is reserved. Delete clears the shortcut.',
  },
  render: (args) =>
    html`<div style="max-width:26rem">
      <t-hotkey-input
        .label=${args.label}
        .name=${args.name}
        .value=${args.value}
        .reserved=${args.reserved}
        .disabled=${args.disabled}
        .help=${args.help}
        .error=${args.error}
        .invalid=${args.invalid}
        .required=${args.required ?? false}
      ></t-hotkey-input>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
