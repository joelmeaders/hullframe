import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/code-block';
export default {
  title: 'Terminal/Code Block',
  component: 't-code-block',
  tags: ['autodocs'],
  args: guides['t-code-block'].example.props,
  render: (args) =>
    html`<div style="max-width:48rem">
      <t-code-block
        .label=${args.label}
        .language=${args.language}
        .numbers=${args.numbers}
        .highlighted=${args.highlighted}
        .code=${args.code}
      ></t-code-block>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Plain: StoryObj = { args: { language: 'text', numbers: false } };
