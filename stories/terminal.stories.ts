import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { guides } from '../.storybook/docs/catalog';
import '../src/components/terminal';
export default {
  title: 'Terminal/Terminal',
  component: 't-terminal',
  tags: ['autodocs'],
  args: guides['t-terminal'].example.props,
  render: (args) =>
    html`<div style="max-width:48rem">
      <t-terminal
        @t-command=${(event: CustomEvent<{ value: string }>) => {
          const terminal = event.currentTarget as import('../src/components/terminal').TTerminal;
          const command = event.detail.value;
          if (command === 'clear') return terminal.clear();
          const replies: Record<string, string> = {
            help: 'Try status, inspect node, inspect link or clear.',
            status: 'Ready',
            'inspect node': 'Station 07 / Aurora',
            'inspect link': 'Link online / 24 ms',
          };
          terminal.write(
            Object.hasOwn(replies, command) ? replies[command] : 'Unknown command. Type help.',
          );
        }}
        .label=${args.label}
        .prompt=${args.prompt}
        .suggestions=${args.suggestions}
        .output=${args.output}
        .disabled=${args.disabled}
      ></t-terminal>
    </div>`,
} satisfies Meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
