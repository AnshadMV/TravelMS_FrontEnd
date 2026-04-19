import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectAuthUser } from '../../store/features/auth/selectors';
import { TenantDashboardActions } from '../../store/features/tenant-dashboard/actions';
import { selectTenantTheme, selectTenantUiScale } from '../../store/features/tenant-dashboard/selectors';

@Component({
  selector: 'app-tenant-settings-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="px-[var(--tenant-shell-x)] py-[var(--tenant-shell-y)]">
      <div class="tenant-preference-grid">
        <article class="tenant-card p-[var(--tenant-card-pad-lg)]">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Workspace settings</div>
              <h1 class="mt-1.5 text-xl font-extrabold tenant-title">Customize your dashboard</h1>
              <p class="mt-1.5 text-sm tenant-muted">
                Tune the tenant workspace palette and sizing so the whole UI fits the way your team prefers.
              </p>
            </div>
            <a routerLink="/tenant-dashboard" class="tenant-chip px-4 py-2 text-sm font-semibold">
              Back to dashboard
            </a>
          </div>
        </article>

        <div class="tenant-preference-grid-two">
          <div class="tenant-card-soft p-3.5">
                <div class="flex items-center justify-between gap-3">
                  <div>
                    <div class="text-xs font-semibold uppercase tracking-[0.22em] tenant-muted">Preferences</div>
                    <div class="mt-1 text-sm tenant-title">Palette and scale</div>
                  </div>
                  <a routerLink="/tenant-dashboard/settings" class="tenant-chip px-3 py-1.5 text-xs font-semibold">
                    Open
                  </a>
                </div>

                <div class="mt-3">
                  <div class="text-xs font-semibold uppercase tracking-[0.18em] tenant-muted">Palette</div>
                  <div class="mt-2 flex items-center gap-2">
                    <button *ngFor="let option of themeOptions"
                            type="button"
                            class="tenant-palette-swatch"
                            [ngClass]="theme() === option.value ? 'tenant-palette-swatch-active' : ''"
                            [style.--tenant-swatch-color]="option.color"
                            [attr.aria-label]="option.label"
                            (click)="setTheme(option.value)">
                    </button>
                  </div>
                </div>

                <div class="mt-3">
                  <div class="flex items-center justify-between gap-3">
                    <div class="text-xs font-semibold uppercase tracking-[0.18em] tenant-muted">Scale</div>
                    <div class="text-xs font-semibold tenant-title">{{ uiScaleLabel() }}</div>
                  </div>
                  <div class="mt-2 flex items-center gap-2">
                    <button type="button" class="tenant-icon-button h-8 w-8 shrink-0" aria-label="Decrease size" (click)="adjustUiScale(-4)">
                      <span class="material-symbols-rounded text-sm">remove</span>
                    </button>
                    <input class="tenant-range flex-1"
                           type="range"
                           min="30"
                           max="106"
                           step="2"
                           [value]="uiScale()"
                           (input)="setUiScaleFromEvent($event)" />
                    <button type="button" class="tenant-icon-button h-8 w-8 shrink-0" aria-label="Increase size" (click)="adjustUiScale(4)">
                      <span class="material-symbols-rounded text-sm">add</span>
                    </button>
                  </div>
                </div>
              </div>

          <article class="tenant-card p-[var(--tenant-card-pad-lg)]">
            <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Scale and text</div>
            <h2 class="mt-1.5 text-lg font-extrabold tenant-title">Resize the full workspace</h2>
            <p class="mt-1.5 text-sm tenant-muted">This changes typography, card spacing, controls, nav sizing, and section density together.</p>

            <div class="mt-5 flex flex-wrap gap-2">
              <button *ngFor="let preset of scalePresets"
                      type="button"
                      class="tenant-scale-chip"
                      [ngClass]="uiScale() === preset.value ? 'tenant-scale-chip-active' : ''"
                      (click)="setUiScale(preset.value)">
                {{ preset.label }}
              </button>
            </div>

            <div class="mt-5 rounded-[var(--tenant-radius-md)] border border-[var(--tenant-border)] bg-white/55 p-4">
              <div class="flex items-center justify-between gap-3">
                <div>
                  <div class="text-sm font-semibold tenant-title">{{ uiScaleLabel() }}</div>
                  <div class="mt-1 text-xs tenant-muted">{{ uiScale() }}% interface scale</div>
                </div>
                <div class="flex items-center gap-2">
                  <button type="button" class="tenant-icon-button h-9 w-9" aria-label="Decrease size" (click)="adjustUiScale(-2)">
                    <span class="material-symbols-rounded text-sm">remove</span>
                  </button>
                  <button type="button" class="tenant-icon-button h-9 w-9" aria-label="Increase size" (click)="adjustUiScale(2)">
                    <span class="material-symbols-rounded text-sm">add</span>
                  </button>
                </div>
              </div>

              <input class="tenant-range mt-4"
                     type="range"
                     min="30"
                     max="106"
                     step="2"
                     [value]="uiScale()"
                     (input)="setUiScaleFromEvent($event)" />
            </div>
          </article>
        </div>

        <article class="tenant-card p-[var(--tenant-card-pad-lg)]">
          <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Preview</div>
          <h2 class="mt-1.5 text-lg font-extrabold tenant-title">Live workspace sample</h2>

          <div class="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)]">
            <div class="tenant-card-soft p-4">
              <div class="flex items-center justify-between gap-3">
                <div>
                  <div class="text-xs font-semibold uppercase tracking-[0.2em] tenant-muted">Tenant overview</div>
                  <div class="mt-1.5 text-lg font-extrabold tenant-title">{{ currentUser()?.tenantName || 'Tenant workspace' }}</div>
                </div>
                <div class="tenant-icon-badge h-10 w-10">
                  <span class="material-symbols-rounded">dashboard</span>
                </div>
              </div>

              <div class="mt-4 grid gap-3 sm:grid-cols-3">
                <div class="tenant-card bg-white/70 p-4">
                  <div class="text-xs font-semibold uppercase tracking-[0.18em] tenant-muted">Cards</div>
                  <div class="mt-2 text-lg font-extrabold tenant-title">Scaled</div>
                </div>
                <div class="tenant-card bg-white/70 p-4">
                  <div class="text-xs font-semibold uppercase tracking-[0.18em] tenant-muted">Typography</div>
                  <div class="mt-2 text-lg font-extrabold tenant-title">Dynamic</div>
                </div>
                <div class="tenant-card bg-white/70 p-4">
                  <div class="text-xs font-semibold uppercase tracking-[0.18em] tenant-muted">Palette</div>
                  <div class="mt-2 text-lg font-extrabold tenant-title">{{ themeLabel() }}</div>
                </div>
              </div>
            </div>

            <div class="tenant-card-soft p-4">
              <div class="text-xs font-semibold uppercase tracking-[0.2em] tenant-muted">Applied settings</div>
              <div class="mt-3 space-y-3">
                <div class="flex items-center justify-between gap-3">
                  <span class="text-sm font-semibold tenant-title">Current palette</span>
                  <span class="tenant-chip px-3 py-1.5 text-xs font-semibold">{{ themeLabel() }}</span>
                </div>
                <div class="flex items-center justify-between gap-3">
                  <span class="text-sm font-semibold tenant-title">Current scale</span>
                  <span class="tenant-chip-accent px-3 py-1.5 text-xs font-semibold">{{ uiScale() }}%</span>
                </div>
                <div class="flex items-center justify-between gap-3">
                  <span class="text-sm font-semibold tenant-title">Effect</span>
                  <span class="text-xs tenant-muted">Whole tenant dashboard</span>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  `
})
export class TenantSettingsPage {
  private readonly store = inject(Store);

  readonly currentUser = this.store.selectSignal(selectAuthUser);
  readonly theme = this.store.selectSignal(selectTenantTheme);
  readonly uiScale = this.store.selectSignal(selectTenantUiScale);

  readonly themeOptions = [
    { label: 'Sky', value: 'sky' as const, color: '#5a8cff', description: 'Crisp blue SaaS palette' },
    { label: 'Sage', value: 'sage' as const, color: '#2fa886', description: 'Balanced green operations tone' },
    { label: 'Sunset', value: 'sunset' as const, color: '#ff8a58', description: 'Warm premium orange palette' },
];

  readonly scalePresets = [
    { label: 'Compact', value: 30 },
    { label: 'Tight', value: 50 },
    { label: 'Relaxed', value: 70 },
    { label: 'Balanced', value: 94 },
    { label: 'Comfort', value: 100 },
    { label: 'Expanded', value: 106 }
  ];

  readonly themeLabel = computed(() => this.themeOptions.find(option => option.value === this.theme())?.label || 'Sky');
  readonly uiScaleLabel = computed(() => {
    const scale = this.uiScale();
    if (scale <= 30) {
      return 'Compact';
    }

    if (scale >= 102) {
      return 'Large';
    }

    return 'Balanced';
  });

  setTheme(theme: 'sky' | 'sage' | 'sunset'): void {
    this.store.dispatch(TenantDashboardActions.setTheme({ theme }));
  }

  setUiScale(uiScale: number): void {
    this.store.dispatch(TenantDashboardActions.setUiScale({ uiScale }));
  }

  setUiScaleFromEvent(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (!Number.isNaN(value)) {
      this.setUiScale(value);
    }
  }

  adjustUiScale(delta: number): void {
    this.setUiScale(this.uiScale() + delta);
  }
}
