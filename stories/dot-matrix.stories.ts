import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/dot-matrix';
export default {
  title: 'Instrumentation/Dot Matrix',
  component: 't-dot-matrix',
  tags: ['autodocs'],
  args: guides['t-dot-matrix'].example.props,
  render: (args) =>
    html`<div style="max-width:36rem">
      <t-dot-matrix .label=${args.label} .value=${args.value}></t-dot-matrix>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
