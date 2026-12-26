import { useLanguage } from 'src/app/language';
import { Component, ElementRef, Input, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import type { ECharts } from 'echarts/core';
export interface Plot {
  labels: string[];
  values: number[];
  previous?: number[];
}
@Component({
  selector: 'ta-chart',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<div #canvas aria-hidden="true" style="height:238px"></div>
    <details>
      <summary>{{ i18n.t('Ver dados de') }} {{ title }}</summary>
      @for (label of data.labels; track $index) {
        <div class="line">
          {{ label }}
          <b
            >{{ i18n.number(data.values[$index]) }} {{ unit }}
            @if (data.previous) {
              {{ i18n.t('· anterior') }} {{ i18n.number(data.previous[$index]) }} {{ unit }}
            }
          </b>
        </div>
      } @empty {
        {{ i18n.t('Sem registros no período.') }}
      }
    </details>`,
})
export class Chart {
  readonly i18n = useLanguage('common', () => this.mount());
  @ViewChild('canvas') canvas!: ElementRef<HTMLElement>;
  @Input({ required: true }) data!: Plot;
  @Input() title = '';
  @Input() unit = 'kg';
  @Input() kind: 'line' | 'pie' | 'bar' = 'line';
  private graph?: ECharts;
  private resize?: ResizeObserver;
  private closed = false;
  ngAfterViewInit() {
    void this.mount();
  }
  private async mount() {
    const core = await import('./echarts');
    if (this.closed) return;
    this.resize?.disconnect();
    this.graph?.dispose();
    this.graph = core.init(this.canvas.nativeElement, undefined, {
      locale: this.i18n.english ? 'EN' : 'PT-BR',
    });
    this.resize = new ResizeObserver(() => this.graph?.resize());
    this.resize.observe(this.canvas.nativeElement);
    this.ngOnChanges();
  }
  ngOnChanges() {
    if (!this.graph) return;
    const { labels, values, previous } = this.data;
    const pie = this.kind === 'pie';
    this.graph.setOption(
      {
        animation: false,
        color: ['#07865e', '#0e7490', '#bef264', '#eeaf52', '#5254a2', '#10b981', '#064e3b', '#85bdd1'],
        tooltip: {
          valueFormatter: (value: unknown) => this.i18n.number(Number(value)),
          trigger: pie ? 'item' : 'axis',
          confine: true,
          renderMode: 'richText',
        },
        legend: pie || previous ? { bottom: 0, itemWidth: 12, itemHeight: 9, type: 'scroll' } : undefined,
        grid: { left: 44, right: 18, top: 16, bottom: previous ? 60 : 32 },
        xAxis: pie
          ? undefined
          : { type: 'category', data: labels, axisLabel: { hideOverlap: true }, axisTick: { show: false } },
        yAxis: pie
          ? undefined
          : {
              type: 'value',
              axisLabel: { formatter: (v: number) => this.i18n.number(v) },
              splitLine: { lineStyle: { color: '#e5ece9' } },
            },
        series: pie
          ? [
              {
                type: 'pie',
                radius: ['51%', '81%'],
                center: ['50%', '44%'],
                label: { show: false },
                itemStyle: { borderWidth: 2, borderColor: '#fff' },
                data: labels.map((name, i) => ({ name, value: values[i] })),
              },
            ]
          : [
              {
                type: this.kind,
                name: this.i18n.t('Atual · ') + this.unit,
                data: values,
                smooth: 0.22,
                showSymbol: labels.length < 12,
                areaStyle: { opacity: 0.09 },
                barMaxWidth: 32,
                itemStyle: { borderRadius: 4 },
              },
              ...(previous
                ? [
                    {
                      type: 'line',
                      name: this.i18n.t('Anterior · ') + this.unit,
                      data: previous,
                      showSymbol: false,
                      lineStyle: { type: 'dashed' },
                    },
                  ]
                : []),
            ],
      },
      true,
    );
  }
  ngOnDestroy() {
    this.closed = true;
    this.resize?.disconnect();
    this.graph?.dispose();
  }
}
