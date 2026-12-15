import { css } from 'lit';
import { baseStyles } from './base';

export const terminalStyles = [
  baseStyles,
  css`
    :host {
      display: block;
      min-width: 0;
      max-width: 100%;
      overflow-wrap: anywhere;
      font-variant-numeric: tabular-nums;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .row > *,
    label {
      min-width: 0;
      max-width: 100%;
    }
    button,
    input,
    select {
      min-height: 34px;
      max-width: 100%;
      min-width: 0;
      padding: 5px 9px;
      border: var(--t-line-width, 1px) solid var(--t-control-border);
      background: var(--t-bg);
      color: var(--t-text);
    }
    button {
      cursor: pointer;
      color: var(--t-accent);
    }
    button:enabled:hover {
      background: var(--t-raised);
    }
    input::placeholder {
      opacity: 1;
      color: var(--t-muted);
    }

    strong {
      color: var(--t-accent);
    }
    small {
      color: var(--t-muted);
      font-size: 0.9em;
    }
    pre,
    code,
    kbd {
      font: inherit;
      margin: 0;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
    .panel {
      border: 1px solid var(--t-border);
      background: var(--t-bg);
      padding: 12px;
      margin-block: 8px;
      max-height: 22rem;
      overflow: auto;
      scroll-padding: 8px;
    }
    .panel:focus-visible {
      outline-offset: -3px;
    }
  `,
];
