import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import '../src/components/split-button';
export default {
  title: 'Application/Split Button',
  component: 't-split-button',
  tags: ['autodocs'],
  render: (args) =>
    html`<t-split-button
      label="Export"
      menu-label="Export formats"
      ?loading=${args.loading}
      ?disabled=${args.disabled}
      .options=${[
        { value: 'csv', label: 'Export CSV' },
        { value: 'json', label: 'Export JSON' },
      ]}
    ></t-split-button>`,
} satisfies Meta;
export const Default: StoryObj = { name: 'Primary and alternatives' };
export const Loading: StoryObj = { args: { loading: true } };
export const Disabled: StoryObj = { args: { disabled: true } };
