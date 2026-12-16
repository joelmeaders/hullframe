import { LitElement, css, html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { KanbanCard } from '../src/components/kanban';
import type { InspectorEdit } from '../src/components/inspector';
const columns = [
  { id: 'ready', label: 'Ready' },
  { id: 'doing', label: 'In progress' },
  { id: 'done', label: 'Complete' },
];
interface Task extends KanbanCard {
  date: string;
  hours: number;
  owner: string;
}
class ProjectManager extends LitElement {
  static properties = {
    tasks: { state: true },
    selected: { state: true },
    message: { state: true },
  };
  private tasks: Task[] = [
    {
      id: '01',
      label: 'Verify ground link',
      column: 'ready',
      date: '2026-12-16',
      hours: 3,
      owner: 'Avery',
    },
    {
      id: '02',
      label: 'Test failover',
      column: 'ready',
      date: '2026-12-18',
      hours: 2,
      owner: 'Rae',
    },
    {
      id: '03',
      label: 'Calibrate sensors',
      column: 'doing',
      date: '2026-12-15',
      hours: 5,
      owner: 'Sam',
    },
    { id: '04', label: 'Map orbit', column: 'done', date: '2026-12-14', hours: 4, owner: 'Avery' },
  ];
  private selected = '03';
  private message = 'Select a task to edit it. Choose a date with + to add one.';
  static styles = css`
    :host {
      display: block;
      background: var(--t-bg);
      color: var(--t-text);
      font: var(--t-font-size, 14px)/1.5 var(--t-font);
      min-height: 100vh;
      overflow-wrap: anywhere;
    }
    main {
      max-width: 90rem;
      margin: auto;
      padding: clamp(12px, 3vw, 36px);
      display: grid;
      gap: 18px;
      grid-template-columns: minmax(0, 1fr);
    }
    h1,
    h2,
    p {
      margin: 0;
    }
    h1 {
      font-size: 1.6em;
    }
    h2 {
      font-size: 1em;
      color: var(--t-accent);
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
    small {
      color: var(--t-muted);
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
      gap: 1px;
      background: var(--t-border);
      border: 1px solid var(--t-border);
    }
    t-stat,
    section,
    aside {
      background: var(--t-surface);
      padding: 14px;
      min-width: 0;
    }
    section,
    aside {
      display: grid;
      gap: 12px;
      align-content: start;
      border-block-start: 2px solid var(--t-accent);
    }
    .work {
      display: grid;
      grid-template-columns: minmax(0, 3fr) minmax(16rem, 1fr);
      gap: 16px;
    }
    @media (max-width: 62rem) {
      .work {
        grid-template-columns: minmax(0, 1fr);
      }
    }
    input {
      box-sizing: border-box;
      max-width: 100%;
      min-height: 36px;
      font: inherit;
      padding: 6px;
      background: var(--t-bg);
      color: var(--t-text);
      border: 1px solid var(--t-control-border);
    }
    input:focus-visible {
      outline: 2px solid var(--t-focus);
      outline-offset: 2px;
    }
  `;
  private select(e: CustomEvent<{ id: string }>) {
    this.selected = e.detail.id;
    this.message = 'Inspecting ' + this.tasks.find((t) => t.id === this.selected)?.label;
  }
  private change(update: Partial<Task>) {
    this.tasks = this.tasks.map((t) => (t.id === this.selected ? { ...t, ...update } : t));
    this.message = 'Updated task ' + this.selected;
  }
  private async add(e: CustomEvent<{ date: string }>) {
    const id = String(this.tasks.length + 1).padStart(2, '0');
    this.tasks = [
      ...this.tasks,
      { id, label: 'New task ' + id, date: e.detail.date, column: 'ready', owner: 'Rae', hours: 1 },
    ];
    this.selected = id;
    this.message = 'Created task ' + id + ' on ' + e.detail.date;
    await this.updateComplete;
    const inspector = this.shadowRoot!.querySelector('t-inspector')!;
    await inspector.updateComplete;
    const field = inspector.shadowRoot
      ?.querySelector('t-property-grid')
      ?.shadowRoot?.querySelector('input');
    field?.focus();
    field?.select();
  }
  render() {
    const task = this.tasks.find((t) => t.id === this.selected)!;
    const done = this.tasks.filter((t) => t.column === 'done').length;
    const remaining = this.tasks.reduce((sum, t) => sum + (t.column === 'done' ? 0 : t.hours), 0);
    return html`<main>
      <header>
        <small>PROJECT MANAGER / HF–06 / LOCAL SESSION</small>
        <h1>Aurora · Flight readiness</h1>
      </header>
      <div class="stats">
        <t-stat label="Tasks" .value=${this.tasks.length}></t-stat
        ><t-stat label="Complete" .value=${done}></t-stat>
        <t-stat label="Open effort" unit="h" .value=${remaining}></t-stat>
        <t-stat
          label="Progress"
          unit="%"
          .value=${Math.round((100 * done) / this.tasks.length)}
        ></t-stat>
      </div>
      <p role="status">${this.message}</p>
      <div class="work">
        <section>
          <h2>01 / Task board</h2>
          <t-kanban
            .columns=${columns}
            .cards=${this.tasks.map((t) => ({ ...t, description: `${t.owner} · ${t.hours}h / ${t.date}` }))}
            @t-select=${this.select}
            @t-change=${(e: CustomEvent<{ cards: KanbanCard[]; id: string }>) => {
              const byId = new Map(this.tasks.map((t) => [t.id, t]));
              this.tasks = e.detail.cards.map((c) => ({ ...byId.get(c.id)!, column: c.column }));
              this.selected = e.detail.id;
              this.message = 'Inspecting ' + this.tasks.find((t) => t.id === this.selected)?.label;
            }}
          ></t-kanban>
        </section>
        <aside>
          <h2>02 / Inspector · ${task.id}</h2>
          <t-inspector
            .groups=${[
              {
                label: 'Assignment',
                fields: [
                  { key: 'label', label: 'Task name', value: task.label },
                  {
                    key: 'owner',
                    label: 'Owner',
                    options: ['Rae', 'Avery', 'Sam'],
                    value: task.owner,
                  },
                  { key: 'hours', label: 'Hours', value: task.hours, min: 0, max: 120 },
                ],
              },
            ]}
            @t-change=${(e: CustomEvent<InspectorEdit>) => {
              const { key, value } = e.detail;
              this.change({ [key]: key === 'label' ? String(value).trim() || task.label : value });
            }}
          ></t-inspector>
          <label
            >Due date
            <input
              type="date"
              required
              .value=${task.date}
              @change=${(e: Event) => {
                const field = e.target as HTMLInputElement;
                if (field.reportValidity()) this.change({ date: field.value });
                else field.value = task.date;
              }}
          /></label>
        </aside>
      </div>
      <section>
        <h2>03 / Schedule</h2>
        <small>Choose + to add a task. Changes last for this session.</small>
        <t-scheduler
          date="2026-12-15"
          .entries=${this.tasks}
          @t-date=${this.add}
          @t-select=${this.select}
        ></t-scheduler>
      </section>
    </main>`;
  }
}
if (!customElements.get('project-manager'))
  customElements.define('project-manager', ProjectManager);
export default {
  title: 'Application/Project Manager',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export const Workspace: StoryObj = { render: () => html`<project-manager></project-manager>` };
