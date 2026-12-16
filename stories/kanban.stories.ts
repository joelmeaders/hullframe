import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/kanban';
export default {
  title: 'Productivity/Kanban',
  component: 't-kanban',
  tags: ['autodocs'],
  args: guides['t-kanban'].example.props,
  render: (args) =>
    html`<div style="max-width:64rem">
      <t-kanban .columns=${args.columns} .cards=${args.cards}></t-kanban>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Empty: StoryObj = { args: { columns: [] } };
