import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

interface DonutSegment {
  label: string;
  value: number;
  meta?: string;
  color?: string;
}

@Component({
  selector: 'app-tenant-sparkline',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg class="h-12 w-full" viewBox="0 0 140 48" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient [attr.id]="gradientId" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" [attr.stop-color]="resolvedColor" stop-opacity="0.28"></stop>
          <stop offset="100%" [attr.stop-color]="resolvedColor" stop-opacity="0"></stop>
        </linearGradient>
      </defs>
      <path [attr.d]="areaPath()" [attr.fill]="'url(#' + gradientId + ')'" />
      <polyline
        [attr.points]="points()"
        fill="none"
        [attr.stroke]="resolvedColor"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round" />
    </svg>
  `
})
export class TenantSparkline {
  @Input() values: number[] = [];
  @Input() color = 'var(--tenant-accent)';
  @Input() seed = 'spark';

  get gradientId(): string {
    return `tenant-sparkline-${this.seed.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`;
  }

  get resolvedColor(): string {
    return this.color || 'var(--tenant-accent)';
  }

  points(): string {
    const values = this.normalizedValues();
    return values.map((value, index) => `${index * 23.333},${44 - value * 36}`).join(' ');
  }

  areaPath(): string {
    const points = this.points();
    if (!points) {
      return '';
    }

    return `M 0 44 L ${points.split(' ').join(' L ')} L 140 44 Z`;
  }

  private normalizedValues(): number[] {
    const values = this.values.length ? this.values : [2, 4, 3, 5, 4, 6];
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = Math.max(max - min, 1);
    return values.map(value => (value - min) / range);
  }
}

@Component({
  selector: 'app-tenant-line-chart',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex h-full flex-col">
      <div *ngIf="primary.length; else emptyChart" class="relative flex-1">
        <svg class="h-[17rem] w-full" viewBox="0 0 640 300" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient [attr.id]="areaGradientId" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="var(--tenant-accent)" stop-opacity="0.28"></stop>
              <stop offset="100%" stop-color="var(--tenant-accent)" stop-opacity="0"></stop>
            </linearGradient>
          </defs>
          <g class="tenant-chart-grid">
            <line *ngFor="let level of [0,1,2,3,4]" x1="36" [attr.y1]="36 + (level * 48)" x2="616" [attr.y2]="36 + (level * 48)"></line>
          </g>
          <path [attr.d]="primaryAreaPath()" [attr.fill]="'url(#' + areaGradientId + ')'" />
          <polyline *ngIf="secondary.length"
                    [attr.points]="secondaryPoints()"
                    class="tenant-chart-line-secondary"></polyline>
          <polyline [attr.points]="primaryPoints()" class="tenant-chart-line-primary"></polyline>
          <line *ngIf="highlightIndex > -1" class="tenant-chart-focus-line"
                [attr.x1]="pointX(highlightIndex)" [attr.x2]="pointX(highlightIndex)"
                y1="28" y2="236"></line>
          <circle *ngIf="highlightIndex > -1" [attr.cx]="pointX(highlightIndex)" [attr.cy]="pointY(primary[highlightIndex] || 0)" r="7" class="tenant-chart-focus-dot"></circle>
        </svg>

        <div *ngIf="highlightIndex > -1"
             class="pointer-events-none absolute top-4 rounded-2xl border border-[var(--tenant-border)] bg-white/90 px-3 py-2 text-xs shadow-lg"
             [style.left.px]="tooltipLeft()">
          <div class="font-semibold text-[var(--tenant-text)]">{{ labels[highlightIndex] || 'Current' }}</div>
          <div class="tenant-muted mt-1">{{ primaryLabel }} {{ highlightValue() }}</div>
        </div>
      </div>

      <div *ngIf="primary.length" class="mt-4 grid grid-cols-7 gap-2 text-center text-xs">
        <div *ngFor="let label of labels" class="tenant-muted">{{ label }}</div>
      </div>

      <ng-template #emptyChart>
        <div class="flex h-[17rem] items-center justify-center rounded-[1.75rem] border border-dashed border-[var(--tenant-border)] bg-white/55 text-sm tenant-muted">
          No trend data yet.
        </div>
      </ng-template>
    </div>
  `
})
export class TenantLineChart {
  @Input() labels: string[] = [];
  @Input() primary: number[] = [];
  @Input() secondary: number[] = [];
  @Input() primaryLabel = 'Primary';
  @Input() highlightIndex = -1;
  @Input() seed = 'line';

  get areaGradientId(): string {
    return `tenant-line-gradient-${this.seed.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`;
  }

  primaryPoints(): string {
    return this.buildPoints(this.primary);
  }

  secondaryPoints(): string {
    return this.buildPoints(this.secondary);
  }

  primaryAreaPath(): string {
    const points = this.primaryPoints();
    if (!points) {
      return '';
    }

    return `M 36 236 L ${points.split(' ').join(' L ')} L 616 236 Z`;
  }

  pointX(index: number): number {
    const length = Math.max(this.primary.length - 1, 1);
    return 36 + ((580 / length) * index);
  }

  pointY(value: number): number {
    const maxValue = Math.max(...this.primary, ...this.secondary, 1);
    return 236 - ((value / maxValue) * 180);
  }

  tooltipLeft(): number {
    const x = this.pointX(this.highlightIndex);
    return Math.min(Math.max(x - 48, 24), 500);
  }

  highlightValue(): string {
    return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(this.primary[this.highlightIndex] || 0);
  }

  private buildPoints(values: number[]): string {
    if (!values.length) {
      return '';
    }

    return values
      .map((value, index) => `${this.pointX(index)},${this.pointY(value)}`)
      .join(' ');
  }
}

@Component({
  selector: 'app-tenant-donut-chart',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-center">
      <div class="relative mx-auto h-52 w-52 rounded-full border border-[var(--tenant-border)] p-5">
        <div class="h-full w-full rounded-full" [style.background]="gradient()"></div>
        <div class="absolute inset-[2.45rem] flex flex-col items-center justify-center rounded-full bg-white/90 shadow-inner">
          <div class="text-[0.7rem] uppercase tracking-[0.24em] tenant-muted">{{ title }}</div>
          <div class="mt-2 text-3xl font-extrabold tenant-title">{{ total() }}</div>
          <div class="mt-1 text-xs tenant-muted">{{ subtitle }}</div>
        </div>
      </div>

      <div class="space-y-4">
        <div *ngFor="let segment of normalizedSegments()" class="flex items-start gap-3">
          <span class="mt-1 h-3.5 w-3.5 rounded-full" [style.background]="segment.color"></span>
          <div class="flex-1">
            <div class="flex items-center justify-between gap-3">
              <div class="text-sm font-semibold tenant-title">{{ segment.label }}</div>
              <div class="text-sm font-semibold tenant-title">{{ segment.value }}</div>
            </div>
            <div class="mt-1 text-xs tenant-muted">{{ segment.meta || 'Portfolio segment' }}</div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class TenantDonutChart {
  @Input() title = 'Mix';
  @Input() subtitle = 'Active records';
  @Input() segments: DonutSegment[] = [];

  total(): number {
    return this.normalizedSegments().reduce((sum, segment) => sum + segment.value, 0);
  }

  normalizedSegments(): Required<DonutSegment>[] {
    const palette = [
      'var(--tenant-accent-strong)',
      'var(--tenant-accent)',
      'rgba(114, 192, 255, 0.78)',
      'rgba(206, 230, 255, 1)'
    ];

    return this.segments
      .filter(segment => segment.value > 0)
      .map((segment, index) => ({
        label: segment.label,
        value: segment.value,
        meta: segment.meta || '',
        color: segment.color || palette[index % palette.length]
      }));
  }

  gradient(): string {
    const segments = this.normalizedSegments();
    const total = segments.reduce((sum, segment) => sum + segment.value, 0) || 1;
    let start = 0;

    const stops = segments.map(segment => {
      const size = (segment.value / total) * 100;
      const stop = `${segment.color} ${start}% ${start + size}%`;
      start += size;
      return stop;
    });

    return `conic-gradient(${stops.join(', ')})`;
  }
}
