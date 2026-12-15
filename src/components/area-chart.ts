import type { PropertyValues } from 'lit';
import { HullframeElement } from '../internal/base';
import { preparePlot, seriesPlot, plotStyles, type Series } from '../internal/series';
/** Filled series with optional cumulative stacking. */
export class TAreaChart extends HullframeElement {
  static properties = {
    label: {},
    series: { attribute: false },
    labels: { attribute: false },
    cursor: { state: true },
    stacked: { type: Boolean },
  };
  label = 'Volume';
  /** Replace this array to update the plot. Use equal lengths and finite samples. */
  series: Series[] = [];
  /** Names in sample order. */
  labels: string[] = [];
  /** Add each series to the totals below it. Use nonnegative samples. */
  stacked = false;
  private cursor?: number;
  static styles = plotStyles;
  private chart: ReturnType<typeof preparePlot>;
  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has('series') || changed.has('stacked'))
      this.chart = preparePlot(this.series, true, this.stacked);
    if (!this.chart || (this.cursor !== undefined && this.cursor >= this.series[0].values.length))
      this.cursor = undefined;
  }
  render() {
    return seriesPlot(
      this,
      this.label,
      this.series,
      this.labels,
      this.cursor,
      (i) => (this.cursor = i),
      this.chart,
    );
  }
}
if (!customElements.get('t-area-chart')) customElements.define('t-area-chart', TAreaChart);
declare global {
  interface HTMLElementTagNameMap {
    't-area-chart': TAreaChart;
  }
}
