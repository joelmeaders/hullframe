import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/scheduler';
export default {
  title: 'Productivity/Scheduler',
  component: 't-scheduler',
  tags: ['autodocs'],
  args: guides['t-scheduler'].example.props,
  render: (args) =>
    html`<div style="max-width:64rem">
      <t-scheduler .date=${args.date} .view=${args.view} .entries=${args.entries}></t-scheduler>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Month: StoryObj = { args: { view: 'month' } };
export const Day: StoryObj = { args: { view: 'day' } };
