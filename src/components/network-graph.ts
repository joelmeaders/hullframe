import { html, svg } from 'lit';
import { HullframeElement } from '../internal/base';
import { instrumentStyles, clamp, empty } from '../internal/instrument';
/** Directed dependencies. Nodes are numbered in input order. */
export class TNetworkGraph extends HullframeElement {
  static properties = { label: {}, nodes: { attribute: false } };
  label = 'Topology';
  /** Coordinates are percentages. Connect nodes by id. */
  nodes: { id: string; label: string; x: number; y: number; links?: string[] }[] = [];
  static styles = instrumentStyles;
  render() {
    if (!this.nodes.length) return empty(this.label);
    const points = this.nodes.map((node, i) => ({
      ...node,
      index: i + 1,
      x: 20 + clamp(node.x, 0, 100) * 4.4,
      y: 20 + clamp(node.y, 0, 100) * 1.8,
    }));
    const byId = new Map(points.map((p) => [p.id, p]));
    const links = points.flatMap((p) =>
      (p.links ?? []).flatMap((id) => {
        const target = byId.get(id);
        return target ? [[p, target]] : [];
      }),
    );
    return html`<figure>
      <figcaption>${this.label}<small>${links.length} links</small></figcaption>
      <svg viewBox="0 0 480 220" aria-hidden="true">
        ${links.map(([a, b]) => svg`<line x1=${a.x} y1=${a.y} x2=${b.x} y2=${b.y} stroke="currentColor" stroke-width="2"/>`)}
        ${points.map((p) => svg`<circle cx=${p.x} cy=${p.y} r="17" fill="var(--t-bg)" stroke="currentColor" stroke-width="2"/><text x=${p.x} y=${p.y + 6} fill="currentColor" font-size="17" text-anchor="middle">${p.index}</text>`)}
      </svg>
      ${points.map((p) => html`<div class="row"><b>${p.index}. ${p.label}</b><span>${p.links?.length ? 'To ' + p.links.map((id) => byId.get(id)?.label ?? 'Unknown').join(', ') : 'No outgoing links'}</span></div>`)}
    </figure>`;
  }
}
if (!customElements.get('t-network-graph')) customElements.define('t-network-graph', TNetworkGraph);
declare global {
  interface HTMLElementTagNameMap {
    't-network-graph': TNetworkGraph;
  }
}
