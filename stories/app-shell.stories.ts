import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import '../src/components/app-shell';
export default {
  title: 'Application/App Shell',
  component: 't-app-shell',
  tags: ['autodocs'],
  render: () =>
    html`<t-app-shell
      ><strong slot="header">Signal archive</strong
      ><t-sidebar
        slot="navigation"
        .items=${[{ label: 'Inbox', icon: 'folder', value: 'inbox' }]}
      ></t-sidebar>
      <p style="margin: 14px">Choose a recording</p>
      <t-status-bar slot="footer" message="Ready"></t-status-bar
    ></t-app-shell>`,
} satisfies Meta;
export const Default: StoryObj = { name: 'Frame' };
