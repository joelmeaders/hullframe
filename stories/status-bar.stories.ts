import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import '../src/components/status-bar';
export default {
  title: 'Application/Status Bar',
  component: 't-status-bar',
  tags: ['autodocs'],
  render: () =>
    html`<t-status-bar message="Connected">4 channels<span slot="end">48 kHz</span></t-status-bar>`,
} satisfies Meta;
export const Default: StoryObj = { name: 'Connection' };
