import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';

export type TenantThemeId = 'sky' | 'sage' | 'sunset';

export interface TenantThemePreset {
  id: TenantThemeId;
  label: string;
  shortLabel: string;
  icon: string;
  preview: string;
}

const TENANT_THEME_STORAGE_KEY = 'travelms.tenant-dashboard.theme';

@Injectable({ providedIn: 'root' })
export class TenantDashboardThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly themeOrder: TenantThemeId[] = ['sky', 'sage', 'sunset'];

  readonly themes: TenantThemePreset[] = [
    { id: 'sky', label: 'Sky', shortLabel: 'Sky', icon: 'water_drop', preview: 'linear-gradient(135deg, #4aa7f8 0%, #1671e6 100%)' },
    { id: 'sage', label: 'Sage', shortLabel: 'Sage', icon: 'spa', preview: 'linear-gradient(135deg, #27b08e 0%, #0f8a6d 100%)' },
    { id: 'sunset', label: 'Sunset', shortLabel: 'Sunset', icon: 'sunny', preview: 'linear-gradient(135deg, #ff8a58 0%, #d9602d 100%)' }
  ];

  readonly themeId = signal<TenantThemeId>(this.loadSavedTheme());
  readonly activeTheme = computed(() => this.themes.find(theme => theme.id === this.themeId()) ?? this.themes[0]);
  readonly themeClass = computed(() => `tenant-theme-${this.themeId()}`);

  constructor() {
    effect(() => {
      if (!this.isBrowser) {
        return;
      }

      window.localStorage.setItem(TENANT_THEME_STORAGE_KEY, this.themeId());
    });
  }

  cycleTheme(): void {
    const currentIndex = this.themeOrder.indexOf(this.themeId());
    const nextIndex = (currentIndex + 1) % this.themeOrder.length;
    this.themeId.set(this.themeOrder[nextIndex]);
  }

  setTheme(themeId: TenantThemeId): void {
    this.themeId.set(themeId);
  }

  private loadSavedTheme(): TenantThemeId {
    if (!this.isBrowser) {
      return 'sky';
    }

    const savedTheme = window.localStorage.getItem(TENANT_THEME_STORAGE_KEY);
    if (savedTheme === 'sage' || savedTheme === 'sunset' || savedTheme === 'sky') {
      return savedTheme;
    }

    return 'sky';
  }
}
