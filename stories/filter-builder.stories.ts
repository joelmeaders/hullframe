import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/filter-builder';
export default {
  title: 'Productivity/Filter Builder',
  component: 't-filter-builder',
  tags: ['autodocs'],
  args: guides['t-filter-builder'].example.props,
  render: (args) =>
    html`<div style="max-width:64rem">
      <t-filter-builder .fields=${args.fields} .filter=${args.filter}></t-filter-builder>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Empty: StoryObj = { args: { fields: [] } };
