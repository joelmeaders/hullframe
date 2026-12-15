import { css, html, svg, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { HullframeElement } from './base';
import { recoverFocus } from './floating';
import { instrumentStyles, trace, grid, clamp } from './instrument';

export interface Series {
  label: string;
  values: number[];
}
export const inks = ['var(--t-accent)', 'var(--t-text)', 'var(--t-success)', 'var(--t-warning)'];
const strokes = ['none', '10 4', '3 4', '10 3 2 3'];

export function preparePlot(series: Series[], area: boolean, stacked: boolean) {
  const n = series[0]?.values.length;
  if (!n || series.some((s) => s.values.length !== n)) return;
  let min = 0,
    max = 0;
  let previous: number[] | undefined;
  const bands = series.map((s) => {
    const lower = previous;
    const upper = lower ? s.values.map((v, i) => v + lower[i]) : s.values;
    for (const v of upper) {
      min = Math.min(min, v);
      max = Math.max(max, v);
    }
    if (stacked) previous = upper;
    return { lower, upper };
  });
  if (min === max) max = 1;

  if (!Number.isFinite(min) || !Number.isFinite(max)) return;
  const plot = svg`${grid}
 ${bands.map(({ lower, upper }, i) => {
   const d = trace(upper, 480, 160, min, max);
   const color = inks[i % inks.length];
   const floor = lower
     ? trace(lower, 480, 160, min, max, true)
     : 'L480 ' + (160 * max) / (max - min) + 'L0 ' + (160 * max) / (max - min);
   return svg`${area ? svg`<path d=${d + floor + 'Z'} fill=${color} opacity=".22"/>` : nothing}
 <path d=${d} fill="none" stroke=${color} stroke-width="2.5" stroke-dasharray=${strokes[i % 4]}/>`;
 })}`;
  return { min, max, plot };
}

export function seriesPlot(
  host: HullframeElement,
  label: string,
  series: Series[],
  labels: string[],
  cursor: number | undefined,
  setCursor: (index: number | undefined) => void,
  chart: ReturnType<typeof preparePlot>,
) {
  const n = series[0]?.values.length ?? 0;
  if (!chart) {
    const focused = host.shadowRoot?.activeElement;
    if (focused instanceof HTMLElement)
      void host.updateComplete.then(() =>
        recoverFocus(focused, host.shadowRoot?.querySelector('figure')),
      );
    return html`<figure tabindex="-1" aria-label=${label + ' · No data'}>
      <figcaption>${label}</figcaption>
      <small>No data</small>
    </figure>`;
  }
  const index = clamp(cursor ?? n - 1, 0, n - 1);
  const x = n === 1 ? 240 : (480 * index) / (n - 1);
  const sample = labels[index] ?? String(index + 1);
  const readout = series.map((s) => s.label + ' ' + s.values[index]).join(' · ');
  const { plot, min, max } = chart;
  const y = (160 * (max - series[0].values[index])) / (max - min);
  const inspect = (event: PointerEvent) => {
    const box = (event.currentTarget as SVGElement).getBoundingClientRect();
    setCursor(Math.round(clamp((event.clientX - box.left) / box.width, 0, 1) * (n - 1)));
  };
  return html`<figure>
    <figcaption>${label}<small>${min} – ${max}</small></figcaption>
    <div
      class="plot"
      @pointerleave=${(e: PointerEvent) => {
        if (e.pointerType === 'mouse') setCursor(undefined);
      }}
    >
      <strong style=${'margin-left:clamp(0%, calc(' + x / 4.8 + '% - 5ch), max(0%, 100% - 10ch))'}
        >${sample}</strong
      >
      <svg
        viewBox="-2 -4 484 168"
        aria-hidden="true"
        @pointermove=${inspect}
        @pointerdown=${inspect}
      >
        ${plot}
        ${cursor === undefined ? nothing : svg`<path d=${'M0 ' + y + 'H480'} stroke="currentColor" stroke-dasharray="4 3"/><circle cx=${x} cy=${y} r="4" fill="currentColor"/>`}
        <path stroke="currentColor" stroke-width="1.5" d=${'M' + x + ' 0V160'} />
      </svg>
    </div>
    <input
      type="range"
      aria-label=${label + ' sample'}
      min="1"
      max=${n}
      .value=${live(String(index + 1))}
      aria-valuetext=${sample + ' · ' + readout}
      @input=${(e: Event) => setCursor((e.target as HTMLInputElement).valueAsNumber - 1)}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Escape') setCursor(undefined);
      }}
    />
    <div class="row">
      ${series.map(
        (s, i) =>
          html`<span
            ><svg class="key" viewBox="0 0 36 8" aria-hidden="true">
              <path
                d="M0 4H36"
                stroke=${inks[i % 4]}
                stroke-width="3"
                stroke-dasharray=${strokes[i % 4]}
              /></svg
            >${s.label} <b>${s.values[index]}</b></span
          >`,
      )}
      <button
        ?disabled=${cursor === undefined}
        type="button"
        @click=${() => {
          setCursor(undefined);
          host.shadowRoot?.querySelector('input')?.focus();
        }}
      >
        Latest
      </button>
    </div>
  </figure>`;
}
export const plotStyles = [
  ...instrumentStyles,
  css`
    .plot strong {
      display: block;
      width: fit-content;
      min-width: min(10ch, 100%);
      text-align: center;
      padding: 2px 4px;
      background: var(--t-raised);
      border-bottom: 1px solid currentColor;
    }
    input {
      width: 100%;
      min-height: 28px;
      margin: 2px 0;
    }
    .key {
      display: inline-block;
      width: 32px;
      margin-inline-end: 6px;
      vertical-align: middle;
    }
    .row {
      justify-content: flex-start;
      font-size: 0.9em;
    }
  `,
];
