import { css } from 'lit';
import { terminalStyles } from './terminal-styles';
export const productivityStyles = [
  ...terminalStyles,
  css`
    :host {
      display: grid;
      gap: 12px;
    }
    button,
    input,
    select {
      font: inherit;
    }
    button {
      white-space: normal;
      overflow-wrap: anywhere;
    }
    button[aria-pressed='true'] {
      background: var(--t-accent);
      color: var(--t-bg);
    }
    button:disabled {
      cursor: default;
      color: var(--t-muted);
    }
    label {
      display: grid;
      gap: 4px;
    }
    fieldset,
    .box {
      min-width: 0;
      margin: 0;
      padding: 12px;
      border: 1px solid var(--t-border);
    }
    legend {
      padding-inline: 4px;
      max-width: 100%;
      color: var(--t-accent);
    }
    .stack {
      display: grid;
      gap: 8px;
      min-width: 0;
    }
    .columns {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
      gap: 12px;
      align-items: start;
    }
    input[type='checkbox'] {
      width: 24px;
      height: 24px;
      min-height: 24px;
      margin: 0;
      accent-color: var(--t-accent);
    }
    [role='status']:empty {
      position: absolute;
    }
    progress {
      width: 100%;
      accent-color: var(--t-accent);
    }
  `,
];
