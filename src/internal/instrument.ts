import { css, html, svg } from 'lit';
import { baseStyles } from './base';

export const instrumentStyles = [
  baseStyles,
  css`
    :host {
      display: block;
      min-width: 0;
      max-width: 100%;
      overflow-wrap: anywhere;
      font-variant-numeric: tabular-nums;
    }
    figure {
      margin: 0;
      min-width: 0;
    }
    figcaption,
    .row {
      display: flex;
      gap: 6px 12px;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
    }
    figcaption {
      margin-bottom: 10px;
      font-size: 0.9em;
    }
    strong,
    svg {
      color: var(--t-accent);
    }
    small {
      font-size: 0.88em;
      color: var(--t-muted);
    }
    svg {
      display: block;
      max-width: 100%;
      width: 100%;
      overflow: visible;
    }
    summary,
    button,
    select {
      min-height: 30px;
      cursor: pointer;
    }
    select,
    button,
    input {
      max-width: 100%;
      min-width: 0;
      accent-color: var(--t-accent);
    }
    select,
    button {
      color: var(--t-text);
      background: var(--t-surface);
      border: 1px solid var(--t-control-border);
      padding: 4px 8px;
    }
    summary {
      color: var(--t-accent);
      padding-block: 6px;
    }
    summary:focus-visible {
      outline: 2px solid var(--t-focus);
    }
    details {
      margin-top: 6px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: 0.92em;
    }
    td,
    th {
      padding: 5px;
      text-align: start;
      border-block-end: 1px solid var(--t-border);
    }
    td:last-child {
      text-align: end;
    }
    @media (forced-colors: active) {
      svg [stroke]:not([stroke='none']) {
        stroke: CanvasText;
      }
      svg [stroke='var(--t-border)'] {
        stroke: GrayText;
      }
      svg [stroke='var(--t-bg)'] {
        stroke: Canvas;
      }
      svg [fill='var(--t-bg)'] {
        fill: Canvas;
      }
      svg rect[fill^='var('],
      svg [fill='currentColor'],
      svg text {
        fill: CanvasText;
      }
      svg,
      strong {
        color: CanvasText;
      }
    }
  `,
];
export function clamp(value: number, min: number, max: number) {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
}
export function empty(label: string) {
  return html`<figure>
    <figcaption>${label}</figcaption>
    <small>No data</small>
  </figure>`;
}
export const grid = /* @__PURE__ */ svg`<path stroke="var(--t-border)" stroke-width=".7" fill="none" d="M0 0H480M0 40H480M0 80H480M0 120H480M0 160H480M96 0V160M192 0V160M288 0V160M384 0V160"/>`;
export function bounds(values: number[]) {
  let min = Infinity,
    max = -Infinity;
  for (const n of values) {
    if (!Number.isFinite(n)) return { min: NaN, max: NaN };
    min = Math.min(min, n);
    max = Math.max(max, n);
  }
  return { min, max };
}
// Preserve the order of the high and low points in each column, including short spikes.
export function trace(
  values: number[],
  width: number,
  height: number,
  min: number,
  max: number,
  reverse = false,
) {
  const stride = Math.ceil(values.length / width);
  const points: string[] = [];
  const add = (i: number) => {
    const x = (width * i) / Math.max(1, values.length - 1);
    const y = max === min ? height / 2 : (height * (max - values[i])) / (max - min);
    points.push(x.toFixed(2) + ' ' + y.toFixed(2));
  };
  for (let i = 0; i < values.length; i += stride) {
    let lo = i,
      hi = i;
    for (let j = i + 1; j < Math.min(i + stride, values.length); j++) {
      if (values[j] < values[lo]) lo = j;
      if (values[j] > values[hi]) hi = j;
    }
    if (i === 0 && Math.min(lo, hi) > 0) add(0);
    add(Math.min(lo, hi));
    if (lo !== hi) add(Math.max(lo, hi));
  }
  if (values.length === 1)
    points.push(width + ' ' + height * (max === min ? 0.5 : (max - values[0]) / (max - min)));
  else if (values.length > 1 && (values.length - 1) % stride !== 0) add(values.length - 1);
  return reverse ? 'L' + points.reverse().join('L') : 'M' + points.join('L');
}
export function trend(values: number[], threshold?: number, { min, max } = bounds(values)) {
  if (!Number.isFinite(min)) return;
  const low = Math.min(min, threshold ?? min),
    high = Math.max(max, threshold ?? max);
  const line =
    threshold === undefined ? 0 : high === low ? 16 : (32 * (high - threshold)) / (high - low);
  return html`<svg viewBox="0 0 150 36" aria-hidden="true">
    ${threshold === undefined ? '' : svg`<path d=${'M0 ' + (line + 2) + 'H150'} stroke="currentColor" stroke-dasharray="3 3"/>`}
    <path
      transform="translate(0 2)"
      d=${trace(values, 150, 32, low, high)}
      fill="none"
      stroke="currentColor"
      stroke-width="2"
    />
  </svg>`;
}
