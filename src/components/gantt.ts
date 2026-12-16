import { html, css, nothing } from 'lit';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
import { repeat } from 'lit/directives/repeat.js';
import { parseDate } from '../internal/date';
export interface GanttTask {
  id: string;
  label: string;
  start: string;
  end: string;
  progress: number;
  dependencies?: string[];
}
/** Compare inclusive date spans, completion and preceding tasks.
 * @fires {CustomEvent<{id:string}>} t-select - Inspect this task.
 */
export class TGantt extends HullframeElement {
  static properties = { tasks: { attribute: false } };
  tasks: GanttTask[] = [];
  static styles = [
    ...productivityStyles,
    css`
      .track {
        background: var(--t-surface);
        border: 1px solid var(--t-border);
      }
      progress {
        display: block;
        min-width: 2px;
      }
    `,
  ];
  render() {
    if (!this.tasks.length) return 'No tasks';
    const names = new Map(this.tasks.map((t) => [t.id, t.label]));
    const spans = this.tasks.map((t) => ({
      task: t,
      start: parseDate(t.start)?.getTime(),
      end: parseDate(t.end)?.getTime(),
    }));
    let first = Infinity,
      last = -Infinity;
    for (const { start, end } of spans) {
      if (start === undefined || end === undefined || end < start)
        return html`<span role="status"
          >Check task dates. Each end must be on or after its start.</span
        >`;
      first = Math.min(first, start);
      last = Math.max(last, end);
    }
    const day = 86400000,
      scale = 100 / (last - first + day);
    return html`<div class="row" style="justify-content:space-between">
        <strong>${new Date(first).toISOString().slice(0, 10)}</strong
        >${new Date(last).toISOString().slice(0, 10)}
      </div>
      ${repeat(
        spans,
        (s) => s.task.id,
        ({ task, start, end }) => {
          const progress = Number.isFinite(task.progress)
            ? Math.min(100, Math.max(0, task.progress))
            : 0;
          return html`<div class="stack">
            <div class="row">
              <button @click=${() => this.emit('t-select', { id: task.id })}>${task.label}</button
              >${task.start} – ${task.end} · ${(end! - start!) / day + 1} days · ${progress}%
            </div>
            <div class="track">
              <progress
                aria-label=${task.label}
                style="margin-inline-start:${(start! - first) * scale}%;width:${(end! - start! + day) * scale}%"
                max="100"
                value=${progress}
              ></progress>
            </div>
            ${task.dependencies?.length ? html`<small>After ${task.dependencies.map((id) => names.get(id) ?? id).join(', ')}</small>` : nothing}
          </div>`;
        },
      )}`;
  }
}
if (!customElements.get('t-gantt')) customElements.define('t-gantt', TGantt);
declare global {
  interface HTMLElementTagNameMap {
    't-gantt': TGantt;
  }
}
