import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import '../src/components/context-menu';
export default {
  title: 'Application/Context Menu',
  component: 't-context-menu',
  tags: ['autodocs'],
  render: (args) =>
    html`<t-context-menu
      label="Recording actions"
      .options=${
        args.empty
          ? []
          : [
              { value: 'move', label: 'Move', children: [{ value: 'archive', label: 'Archive' }] },
              { value: 'delete', label: 'Delete', disabled: true },
            ]
      }
      >Channel 04</t-context-menu
    >`,
} satisfies Meta;
export const Default: StoryObj = { name: 'Nested actions' };
export const Empty: StoryObj = { args: { empty: true } };
