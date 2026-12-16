import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/drop-zone';
export default {
  title: 'Productivity/Drop Zone',
  component: 't-drop-zone',
  tags: ['autodocs'],
  args: guides['t-drop-zone'].example.props,
  render: (args) =>
    html`<div style="max-width:64rem">
      <t-drop-zone
        .label=${args.label}
        .multiple=${args.multiple}
        .progress=${args.progress}
        .disabled=${args.disabled}
      ></t-drop-zone>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Uploading: StoryObj = { args: { progress: 48 } };
export const Disabled: StoryObj = { args: { disabled: true } };
