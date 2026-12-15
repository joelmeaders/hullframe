import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import '../src/components/button-group';
export default {
  title: 'Application/Button Group',
  component: 't-button-group',
  tags: ['autodocs'],
  render: (args) =>
    html`<t-button-group label="Playback" ?vertical=${args.vertical}
      ><t-button>Play</t-button><t-button variant="secondary">Pause</t-button
      ><t-button disabled>Stop</t-button></t-button-group
    >`,
} satisfies Meta;
export const Default: StoryObj = { name: 'Related actions' };
export const Vertical: StoryObj = { args: { vertical: true } };
