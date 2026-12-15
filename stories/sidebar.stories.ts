import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import '../src/components/sidebar';
export default {
  title: 'Application/Sidebar',
  component: 't-sidebar',
  tags: ['autodocs'],
  render: (args) =>
    html`<t-sidebar
      ?collapsed=${args.collapsed}
      value="inbox"
      .items=${[
        { value: 'inbox', label: 'Inbox', icon: 'folder', badge: '4' },
        { value: 'saved', label: 'Saved', icon: 'file', section: 'Personal' },
        { value: 'shared', label: 'Shared', icon: 'user', section: 'Personal', disabled: true },
      ]}
    ></t-sidebar>`,
} satisfies Meta;
export const Default: StoryObj = { name: 'Navigation' };
export const Collapsed: StoryObj = { args: { collapsed: true } };
