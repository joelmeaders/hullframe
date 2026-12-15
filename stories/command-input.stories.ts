import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/command-input';
export default {
  title: 'Terminal/Command Input',
  component: 't-command-input',
  tags: ['autodocs'],
  args: guides['t-command-input'].example.props,
  render: (args) =>
    html`<div style="max-width:48rem">
      <t-command-input
        .label=${args.label}
        .prompt=${args.prompt}
        .suggestions=${args.suggestions}
        .history=${args.history}
        .disabled=${args.disabled}
      ></t-command-input>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
