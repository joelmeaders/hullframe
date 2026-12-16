import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/gantt';
export default {
  title: 'Productivity/Gantt',
  component: 't-gantt',
  tags: ['autodocs'],
  args: guides['t-gantt'].example.props,
  render: (args) =>
    html`<div style="max-width:64rem"><t-gantt .tasks=${args.tasks}></t-gantt></div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Empty: StoryObj = { args: { tasks: [] } };
