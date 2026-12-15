import { html, render, svg } from 'lit';
import { expect, userEvent } from 'storybook/test';
import type { StoryObj } from '@storybook/web-components-vite';
import '../src/index';
import './signal-archive.css';

export default { title: 'Application/Signal Archive', parameters: { layout: 'fullscreen' } };

const recordings = [
  { name: 'Aurora drift', station: 'Tromsø', band: '137.10 MHz', time: '04:32', id: '017' },
  { name: 'Lunar echo', station: 'Svalbard', band: '145.80 MHz', time: '02:16', id: '018' },
  { name: 'Polar crossing', station: 'Reykjavík', band: '137.62 MHz', time: '06:10', id: '019' },
];
function signalArchive() {
  const root = document.createElement('div');
  root.className = 'archive';
  let index = 0;
  let message = 'Ready';
  let view = 'signals';
  const saved = new Set([1]);
  function draw() {
    const item = recordings[index];
    const levels = Array.from({ length: 168 }, (_, i) => {
      const x = i / 168;
      return Math.round(
        4 +
          Math.abs(
            Math.sin(i * 4.7 + index) * Math.cos(i * 0.16 + index) * Math.sin(x * 8 + index),
          ) *
            74 +
          Math.abs(Math.sin(i * 34)) * 13,
      );
    });
    function choose(next: number) {
      index = next;
      message = 'Selected ' + recordings[index].name;
      draw();
    }
    function exportData(format: string) {
      const a = document.createElement('a');
      a.download = 'signal-' + item.id + '.' + format;
      const data =
        format === 'csv'
          ? 'sample,level\n' + levels.map((v, i) => i + ',' + v).join('\n')
          : JSON.stringify({ ...item, levels }, null, 2);
      a.href = URL.createObjectURL(
        new Blob([data], { type: format === 'csv' ? 'text/csv' : 'application/json' }),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      message = 'Export requested • ' + a.download;
      draw();
    }
    const list = recordings.map((_, i) => i).filter((i) => view === 'signals' || saved.has(i));
    render(
      html`<t-app-shell label="Signal browser">
        <div slot="header" class="mast">
          <strong><t-icon name="settings"></t-icon> SIGNAL ARCHIVE</strong><span>RX / 03</span
          ><span class="online">● Local session</span>
        </div>
        <t-sidebar
          slot="navigation"
          label="Library"
          .value=${view}
          .items=${[
            {
              value: 'signals',
              label: 'All signals',
              icon: 'folder',
              badge: String(recordings.length),
            },
            { value: 'saved', label: 'Saved', icon: 'file', badge: String(saved.size) },
          ]}
          @t-select=${(event: CustomEvent) => {
            view = event.detail.value;
            index = view === 'saved' ? ([...saved][0] ?? 0) : 0;
            message = view === 'saved' ? 'Saved recordings' : 'All recordings';
            draw();
          }}
        ></t-sidebar>
        <div class="desk">
          <t-breadcrumb
            collapsible
            .items=${[{ label: 'Library', href: '#library' }, { label: 'Receivers', href: '#receivers' }, { label: view === 'signals' ? 'All signals' : 'Saved' }]}
            @click=${(e: MouseEvent) => {
              if (e.composedPath().some((el) => el instanceof HTMLAnchorElement)) {
                e.preventDefault();
                view = 'signals';
                choose(0);
              }
            }}
          ></t-breadcrumb>
          ${
            list.length
              ? html`<div class="line">
                    <div>
                      <small>RECORDING / ${item.id}</small>
                      <h2>${item.name}</h2>
                    </div>
                    <t-split-button
                      label="Export JSON"
                      menu-label="Other formats"
                      .options=${[{ label: 'Export CSV', value: 'csv' }]}
                      @t-action=${() => exportData('json')}
                      @t-select=${() => exportData('csv')}
                    ></t-split-button>
                  </div>
                  <div class="trace">
                    <div class="line">
                      <span>${item.station} / ${item.band}</span><span>${item.time}</span>
                    </div>
                    <svg
                      viewBox="0 0 840 190"
                      role="img"
                      aria-label=${'Simulated waveform for ' + item.name}
                    >
                      ${levels.map((v, i) => svg`<rect x=${i * 5} y=${95 - v} width="3" height=${2 * v} fill="currentColor"></rect>`)}
                    </svg>
                  </div>
                  <div class="line">
                    <t-button-group label="Browse recordings">
                      <t-button
                        variant="secondary"
                        @click=${() => choose(list[(list.indexOf(index) + list.length - 1) % list.length])}
                        >Previous</t-button
                      >
                      <t-button
                        variant="secondary"
                        @click=${() => choose(list[(list.indexOf(index) + 1) % list.length])}
                        >Next</t-button
                      > </t-button-group
                    ><span>${list.indexOf(index) + 1} / ${list.length}</span>
                  </div>
                  <t-context-menu
                    label="File actions"
                    .options=${[
                      {
                        label: saved.has(index) ? 'Remove from saved' : 'Save recording',
                        value: 'save',
                      },
                      {
                        label: 'Export',
                        value: 'export',
                        children: [
                          { label: 'JSON', value: 'json' },
                          { label: 'CSV', value: 'csv' },
                        ],
                      },
                    ]}
                    @t-select=${(event: CustomEvent) => {
                      const action = event.detail.value;
                      if (action !== 'save') {
                        exportData(action);
                        return;
                      }
                      if (saved.delete(index)) {
                        message = 'Removed from saved';
                        if (view === 'saved') index = [...saved][0] ?? 0;
                      } else {
                        saved.add(index);
                        message = 'Recording saved';
                      }
                      draw();
                    }}
                  >
                    <t-icon name="file" size="16"></t-icon> signal-${item.id}.json</t-context-menu
                  >`
              : html`<p>
                  No saved recordings. Open All signals and choose Save recording under File
                  actions.
                </p>`
          }
        </div>
        <t-status-bar slot="footer" .message=${message}
          ><span slot="end">SIMULATED DATA · 48 kHz</span></t-status-bar
        >
      </t-app-shell>`,
      root,
    );
  }
  draw();
  return root;
}
export const Workspace: StoryObj = {
  render: signalArchive,
  play: async ({ canvasElement }) => {
    const buttons = canvasElement.querySelectorAll('t-button-group t-button');
    await userEvent.click(buttons[1].shadowRoot!.querySelector('button')!);
    await expect(canvasElement.querySelector('h2')).toHaveTextContent('Lunar echo');
    await userEvent.click(buttons[0].shadowRoot!.querySelector('button')!);
    await expect(canvasElement.querySelector('h2')).toHaveTextContent('Aurora drift');
  },
};
