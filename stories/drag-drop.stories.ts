import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/drag-drop';
export default {
  title: 'Interaction/Drag Drop',
  component: 't-drag-drop',
  tags: ['autodocs'],
  args: { ...guides['t-drag-drop'].example.props, disabled: false },
  render: (args) =>
    html`<div style="max-width:26rem">
      <t-drag-drop
        .label=${args.label}
        .items=${args.items}
        .disabled=${args.disabled}
      ></t-drag-drop>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
