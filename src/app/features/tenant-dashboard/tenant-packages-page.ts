import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ConfirmDialog } from '../../shared/components/common/confirm-dialog';
import { CommonDialog } from '../../shared/components/common/common-dialog';
import { TenantDashboardActions } from '../../store/features/tenant-dashboard/actions';
import { TenantPackageDetail } from '../../store/features/tenant-dashboard/models';
import { selectAllPackages, selectPackageDetailsMap, selectPackagesLoading } from '../../store/features/tenant-dashboard/selectors';
import { formatCurrency, formatDate, trimText } from './tenant-dashboard.utils';

@Component({
  selector: 'app-tenant-packages-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CommonDialog, ConfirmDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="space-y-6 p-4">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Packages Workspace</div>
          <h1 class="mt-2 text-3xl font-extrabold tracking-tight tenant-title">Modern itinerary management</h1>
          <p class="mt-2 max-w-3xl text-sm tenant-muted">
            Showcase premium package cards, keep pricing in sync, and update operational status without leaving the dashboard.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <label class="relative min-w-[16rem]">
            <span class="material-symbols-rounded pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base tenant-muted">search</span>
            <input class="tenant-input h-11 pl-11 pr-4 text-sm"
                   type="search"
                   [value]="search()"
                   (input)="search.set(($any($event.target).value || '').trim())"
                   placeholder="Search packages" />
          </label>
          <button type="button" class="tenant-primary-button px-5 py-3 text-sm font-semibold" (click)="openCreateDialog()">
            <span class="material-symbols-rounded text-base">add</span>
            Add Package
          </button>
        </div>
      </div>

      <div class="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_20rem]">
        <article class="tenant-card overflow-hidden p-6">
          <div *ngIf="selectedPackage(); else emptyState" class="grid gap-6 xl:grid-cols-[17rem_minmax(0,1fr)_17rem] xl:items-start">
            <div class="tenant-hero-panel" [ngClass]="heroClass()">
              <div class="tenant-hero-chip">{{ selectedPackage()?.status || 'Live' }}</div>
              <div class="tenant-hero-footer">
                <div class="text-xs uppercase tracking-[0.2em] text-white/80">Featured package</div>
                <div class="mt-2 text-2xl font-extrabold text-white">{{ selectedPackage()?.name }}</div>
              </div>
            </div>

            <div>
              <div class="text-xs font-semibold uppercase tracking-[0.22em] tenant-muted">Selected itinerary</div>
              <h2 class="mt-2 text-[2.35rem] font-extrabold leading-tight tenant-title">{{ selectedPackage()?.name }}</h2>
              <p class="mt-4 text-sm leading-7 tenant-muted">{{ selectedDescription() }}</p>

              <div class="mt-6 grid gap-4 sm:grid-cols-2">
                <div class="tenant-card-soft rounded-[1.5rem] p-4">
                  <div class="text-xs uppercase tracking-[0.18em] tenant-muted">Price</div>
                  <div class="mt-2 text-3xl font-extrabold text-[var(--tenant-accent-strong)]">{{ formatCurrency(selectedPackage()?.basePrice || 0) }}</div>
                  <div class="mt-1 text-xs tenant-muted">Base package fee</div>
                </div>
                <div class="tenant-card-soft rounded-[1.5rem] p-4">
                  <div class="text-xs uppercase tracking-[0.18em] tenant-muted">Duration</div>
                  <div class="mt-2 text-3xl font-extrabold tenant-title">{{ selectedPackage()?.durationDays }}</div>
                  <div class="mt-1 text-xs tenant-muted">Days in itinerary</div>
                </div>
              </div>

              <div class="mt-6 flex flex-wrap gap-3">
                <button type="button" class="tenant-primary-button px-5 py-3 text-sm font-semibold" (click)="openEditDialog()">
                  <span class="material-symbols-rounded text-base">edit</span>
                  Edit details
                </button>
                <button type="button" class="tenant-secondary-button px-5 py-3 text-sm font-semibold" (click)="openStatusDialog()">
                  <span class="material-symbols-rounded text-base">tune</span>
                  Change status
                </button>
                <button type="button" class="tenant-secondary-button px-5 py-3 text-sm font-semibold text-rose-600" (click)="showDeleteDialog.set(true)">
                  <span class="material-symbols-rounded text-base">delete</span>
                  Delete
                </button>
              </div>
            </div>

            <div class="space-y-4">
              <div class="tenant-card-soft rounded-[1.5rem] p-4">
                <div class="text-xs uppercase tracking-[0.18em] tenant-muted">Places</div>
                <div class="mt-3 flex flex-wrap gap-2">
                  <span *ngFor="let place of selectedPackage()?.places || []" class="tenant-chip px-3 py-2 text-xs font-semibold">{{ place }}</span>
                  <span *ngIf="!(selectedPackage()?.places || []).length" class="text-sm tenant-muted">No place data yet.</span>
                </div>
              </div>
              <div class="tenant-card-soft rounded-[1.5rem] p-4">
                <div class="text-xs uppercase tracking-[0.18em] tenant-muted">Inclusions</div>
                <ul class="mt-3 space-y-2 text-sm tenant-muted">
                  <li *ngFor="let inclusion of selectedPackage()?.inclusions || []" class="flex items-start gap-2">
                    <span class="material-symbols-rounded text-[1rem] text-[var(--tenant-accent-strong)]">check_circle</span>
                    <span>{{ inclusion }}</span>
                  </li>
                  <li *ngIf="!(selectedPackage()?.inclusions || []).length">No inclusion list returned yet.</li>
                </ul>
              </div>
              <div class="tenant-card-soft rounded-[1.5rem] p-4">
                <div class="text-xs uppercase tracking-[0.18em] tenant-muted">Exclusions</div>
                <ul class="mt-3 space-y-2 text-sm tenant-muted">
                  <li *ngFor="let exclusion of selectedPackage()?.exclusions || []" class="flex items-start gap-2">
                    <span class="material-symbols-rounded text-[1rem] text-amber-500">remove_circle</span>
                    <span>{{ exclusion }}</span>
                  </li>
                  <li *ngIf="!(selectedPackage()?.exclusions || []).length">No exclusion list returned yet.</li>
                </ul>
              </div>
            </div>
          </div>

          <ng-template #emptyState>
            <div class="flex min-h-[28rem] items-center justify-center rounded-[1.8rem] border border-dashed border-[var(--tenant-border)] bg-white/55 text-sm tenant-muted">
              Package data will appear here after the first API sync.
            </div>
          </ng-template>
        </article>

        <article class="tenant-card p-5">
          <div class="flex items-center justify-between gap-3">
            <div>
              <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Popular Packages</div>
              <h2 class="mt-2 text-xl font-extrabold tenant-title">Portfolio shortlist</h2>
            </div>
            <span class="tenant-chip-accent px-3 py-2 text-xs font-semibold">{{ filteredPackages().length }}</span>
          </div>

          <div class="mt-5 space-y-3">
            <button type="button"
                    *ngFor="let package of popularPackages(); let index = index"
                    class="flex w-full items-center gap-3 rounded-[1.4rem] border border-[var(--tenant-border)] bg-white/75 p-3 text-left transition hover:-translate-y-[1px] hover:shadow-md"
                    (click)="selectPackage(package.id)">
              <div class="tenant-mini-spotlight h-18 w-18 shrink-0 rounded-[1rem]" [ngClass]="miniHeroClass(index)"></div>
              <div class="min-w-0 flex-1">
                <div class="truncate text-lg font-bold tenant-title">{{ package.name }}</div>
                <div class="mt-1 text-sm tenant-muted">{{ package.durationDays }} days</div>
                <div class="mt-2 text-sm font-semibold text-[var(--tenant-accent-strong)]">{{ formatCurrency(package.basePrice) }}</div>
              </div>
            </button>
          </div>
        </article>
      </div>

      <article class="tenant-card p-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Featured Packages</div>
            <h2 class="mt-2 text-xl font-extrabold tenant-title">All packages synced from API</h2>
          </div>
          <div class="tenant-chip px-4 py-2 text-sm font-semibold">
            {{ packagesLoading() ? 'Syncing...' : filteredPackages().length + ' packages' }}
          </div>
        </div>

        <div class="mt-6 grid gap-4 xl:grid-cols-2">
          <article *ngFor="let package of filteredPackages(); let index = index"
                   class="flex gap-4 rounded-[1.8rem] border border-[var(--tenant-border)] bg-white/80 p-4 shadow-sm transition hover:-translate-y-[1px] hover:shadow-lg">
            <div class="tenant-featured-media hidden w-[12.5rem] shrink-0 rounded-[1.45rem] md:block" [ngClass]="featuredClass(index)"></div>
            <div class="min-w-0 flex-1">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <div class="text-xl font-extrabold tenant-title">{{ package.name }}</div>
                  <div class="mt-1 text-sm tenant-muted">{{ package.status || 'Unknown status' }} • Created {{ formatDate(package.createdOn) }}</div>
                </div>
                <div class="text-right">
                  <div class="text-2xl font-extrabold text-[var(--tenant-accent-strong)]">{{ formatCurrency(package.basePrice) }}</div>
                  <div class="text-xs tenant-muted">{{ package.durationDays }} days</div>
                </div>
              </div>

              <p class="mt-4 text-sm leading-7 tenant-muted">{{ packagePreview(package.id) }}</p>

              <div class="mt-5 flex flex-wrap gap-2">
                <button type="button" class="tenant-chip px-3 py-2 text-xs font-semibold" (click)="selectPackage(package.id)">View</button>
                <button type="button" class="tenant-chip px-3 py-2 text-xs font-semibold" (click)="selectPackage(package.id); openEditDialog()">Edit</button>
                <button type="button" class="tenant-chip px-3 py-2 text-xs font-semibold" (click)="selectPackage(package.id); openStatusDialog()">Status</button>
                <button type="button" class="tenant-chip px-3 py-2 text-xs font-semibold text-rose-600" (click)="selectPackage(package.id); showDeleteDialog.set(true)">Delete</button>
              </div>
            </div>
          </article>
        </div>
      </article>
    </section>

    <app-common-dialog
      [visible]="showPackageDialog()"
      [title]="packageMode() === 'create' ? 'Create package' : 'Update package'"
      subtitle="This form is bound directly to the package create and update APIs."
      eyebrow="Package Form"
      maxWidth="4xl"
      headerVariant="light"
      (closed)="closePackageDialog()">
      <form [formGroup]="packageForm" (ngSubmit)="submitPackage()" class="grid gap-5 p-6 lg:grid-cols-2">
        <label class="tenant-form-field">
          <span>Name</span>
          <input class="tenant-input h-12 px-4" type="text" formControlName="name" placeholder="Tropical Paradise Retreat" />
        </label>
        <label class="tenant-form-field">
          <span>Base Price</span>
          <input class="tenant-input h-12 px-4" type="number" min="0" formControlName="basePrice" />
        </label>
        <label class="tenant-form-field">
          <span>Duration Days</span>
          <input class="tenant-input h-12 px-4" type="number" min="1" formControlName="durationDays" />
        </label>
        <label class="tenant-form-field" *ngIf="packageMode() === 'create'">
          <span>Status Id</span>
          <input class="tenant-input h-12 px-4" type="number" min="1" formControlName="statusId" />
        </label>
        <label class="tenant-form-field lg:col-span-2">
          <span>Description</span>
          <textarea class="tenant-input min-h-[7rem] px-4 py-3" formControlName="description" placeholder="Describe the package experience."></textarea>
        </label>
        <label class="tenant-form-field">
          <span>Places</span>
          <textarea class="tenant-input min-h-[8rem] px-4 py-3" formControlName="places" placeholder="One place per line"></textarea>
        </label>
        <label class="tenant-form-field">
          <span>Inclusions</span>
          <textarea class="tenant-input min-h-[8rem] px-4 py-3" formControlName="inclusions" placeholder="One inclusion per line"></textarea>
        </label>
        <label class="tenant-form-field lg:col-span-2">
          <span>Exclusions</span>
          <textarea class="tenant-input min-h-[7rem] px-4 py-3" formControlName="exclusions" placeholder="One exclusion per line"></textarea>
        </label>
        <div class="flex justify-end gap-3 lg:col-span-2">
          <button type="button" class="tenant-secondary-button px-5 py-3 text-sm font-semibold" (click)="closePackageDialog()">Cancel</button>
          <button type="submit" class="tenant-primary-button px-5 py-3 text-sm font-semibold" [disabled]="packageForm.invalid">
            {{ packageMode() === 'create' ? 'Create package' : 'Save package' }}
          </button>
        </div>
      </form>
    </app-common-dialog>

    <app-common-dialog
      [visible]="showStatusDialog()"
      title="Update Package Status"
      subtitle="Status patch request is sent as a numeric status id."
      eyebrow="Package Status"
      maxWidth="xl"
      headerVariant="light"
      (closed)="showStatusDialog.set(false)">
      <form [formGroup]="statusForm" (ngSubmit)="submitStatus()" class="space-y-4 p-6">
        <label class="tenant-form-field">
          <span>Status Id</span>
          <input class="tenant-input h-12 px-4" type="number" min="1" formControlName="statusId" />
        </label>
        <div class="flex justify-end gap-3">
          <button type="button" class="tenant-secondary-button px-5 py-3 text-sm font-semibold" (click)="showStatusDialog.set(false)">Cancel</button>
          <button type="submit" class="tenant-primary-button px-5 py-3 text-sm font-semibold" [disabled]="statusForm.invalid">Save status</button>
        </div>
      </form>
    </app-common-dialog>

    <app-confirm-dialog
      [visible]="showDeleteDialog()"
      title="Delete package?"
      message="This package will be removed through the delete API and then refreshed from the server."
      confirmLabel="Delete"
      variant="danger"
      (cancelled)="showDeleteDialog.set(false)"
      (confirmed)="deleteSelectedPackage()"></app-confirm-dialog>
  `
})
export class TenantPackagesPage {
  private readonly store = inject(Store);
  private readonly fb = inject(FormBuilder);

  readonly packages = this.store.selectSignal(selectAllPackages);
  readonly packageDetails = this.store.selectSignal(selectPackageDetailsMap);
  readonly packagesLoading = this.store.selectSignal(selectPackagesLoading);

  readonly search = signal('');
  readonly selectedPackageId = signal<string | null>(null);
  readonly packageMode = signal<'create' | 'edit'>('create');
  readonly showPackageDialog = signal(false);
  readonly showStatusDialog = signal(false);
  readonly showDeleteDialog = signal(false);

  readonly filteredPackages = computed(() => {
    const query = this.search().toLowerCase();
    if (!query) {
      return this.packages();
    }

    return this.packages().filter(item =>
      item.name.toLowerCase().includes(query) ||
      (item.status || '').toLowerCase().includes(query)
    );
  });

  readonly selectedPackage = computed<TenantPackageDetail | null>(() => {
    const selectedId = this.selectedPackageId();
    if (!selectedId) {
      return null;
    }

    const detail = this.packageDetails()[selectedId];
    if (detail) {
      return detail;
    }

    const summary = this.packages().find(item => item.id === selectedId);
    if (!summary) {
      return null;
    }

    return {
      ...summary,
      description: '',
      places: [],
      inclusions: [],
      exclusions: []
    };
  });

  readonly popularPackages = computed(() => [...this.filteredPackages()].sort((a, b) => b.basePrice - a.basePrice).slice(0, 4));
  readonly selectedDescription = computed(() => trimText(this.selectedPackage()?.description || 'Package description will appear after the detail API resolves.', 280));

  readonly packageForm = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    basePrice: [1500, [Validators.required, Validators.min(1)]],
    durationDays: [7, [Validators.required, Validators.min(1)]],
    statusId: [1, [Validators.required, Validators.min(1)]],
    places: [''],
    inclusions: [''],
    exclusions: ['']
  });

  readonly statusForm = this.fb.group({
    statusId: [1, [Validators.required, Validators.min(1)]]
  });

  constructor() {
    this.store.dispatch(TenantDashboardActions.loadPackages({ force: true }));

    effect(() => {
      const packages = this.packages();
      const selectedId = this.selectedPackageId();
      if (!packages.length) {
        this.selectedPackageId.set(null);
        return;
      }

      const stillExists = packages.some(item => item.id === selectedId);
      const nextId = stillExists ? selectedId : packages[0].id;
      if (!nextId) {
        return;
      }

      if (nextId !== selectedId) {
        this.selectedPackageId.set(nextId);
      }

      if (!this.packageDetails()[nextId]) {
        this.store.dispatch(TenantDashboardActions.loadPackageDetail({ packageId: nextId }));
      }
    });
  }

  selectPackage(packageId: string): void {
    this.selectedPackageId.set(packageId);
    this.store.dispatch(TenantDashboardActions.loadPackageDetail({ packageId }));
  }

  openCreateDialog(): void {
    this.packageMode.set('create');
    this.packageForm.reset({
      name: '',
      description: '',
      basePrice: 1500,
      durationDays: 7,
      statusId: 1,
      places: '',
      inclusions: '',
      exclusions: ''
    });
    this.showPackageDialog.set(true);
  }

  openEditDialog(): void {
    const packageDetail = this.selectedPackage();
    if (!packageDetail) {
      return;
    }

    this.packageMode.set('edit');
    this.packageForm.reset({
      name: packageDetail.name,
      description: packageDetail.description,
      basePrice: packageDetail.basePrice,
      durationDays: packageDetail.durationDays,
      statusId: 1,
      places: packageDetail.places.join('\n'),
      inclusions: packageDetail.inclusions.join('\n'),
      exclusions: packageDetail.exclusions.join('\n')
    });
    this.showPackageDialog.set(true);
  }

  closePackageDialog(): void {
    this.showPackageDialog.set(false);
  }

  openStatusDialog(): void {
    this.statusForm.reset({ statusId: 1 });
    this.showStatusDialog.set(true);
  }

  submitPackage(): void {
    if (this.packageForm.invalid) {
      this.packageForm.markAllAsTouched();
      return;
    }

    const value = this.packageForm.getRawValue();
    const selectedId = this.selectedPackageId();
    const splitLines = (input: string | null) => (input || '')
      .split(/\n|,/)
      .map(item => item.trim())
      .filter(Boolean);

    if (this.packageMode() === 'create') {
      this.store.dispatch(TenantDashboardActions.createPackage({
        payload: {
          name: value.name || '',
          description: value.description || '',
          basePrice: Number(value.basePrice || 0),
          durationDays: Number(value.durationDays || 0),
          statusId: Number(value.statusId || 1),
          places: splitLines(value.places || ''),
          inclusions: splitLines(value.inclusions || ''),
          exclusions: splitLines(value.exclusions || '')
        }
      }));
    } else if (selectedId) {
      this.store.dispatch(TenantDashboardActions.updatePackage({
        payload: {
          id: selectedId,
          name: value.name || '',
          description: value.description || '',
          basePrice: Number(value.basePrice || 0),
          durationDays: Number(value.durationDays || 0)
        }
      }));
    }

    this.showPackageDialog.set(false);
  }

  submitStatus(): void {
    const selectedId = this.selectedPackageId();
    if (!selectedId || this.statusForm.invalid) {
      return;
    }

    this.store.dispatch(TenantDashboardActions.updatePackageStatus({
      packageId: selectedId,
      statusId: Number(this.statusForm.getRawValue().statusId || 1)
    }));
    this.showStatusDialog.set(false);
  }

  deleteSelectedPackage(): void {
    const selectedId = this.selectedPackageId();
    if (!selectedId) {
      return;
    }

    this.store.dispatch(TenantDashboardActions.deletePackage({ packageId: selectedId }));
    this.showDeleteDialog.set(false);
  }

  heroClass(): string {
    const index = this.packages().findIndex(item => item.id === this.selectedPackageId());
    return ['tenant-hero-a', 'tenant-hero-b', 'tenant-hero-c', 'tenant-hero-d'][Math.max(index, 0) % 4];
  }

  miniHeroClass(index: number): string {
    return ['tenant-hero-b', 'tenant-hero-c', 'tenant-hero-d', 'tenant-hero-a'][index % 4];
  }

  featuredClass(index: number): string {
    return ['tenant-hero-a', 'tenant-hero-b', 'tenant-hero-c', 'tenant-hero-d'][index % 4];
  }

  packagePreview(packageId: string): string {
    const detail = this.packageDetails()[packageId];
    if (!detail?.description) {
      return 'Detailed description will be loaded on demand from the package detail API.';
    }

    return trimText(detail.description, 180);
  }

  protected readonly formatCurrency = formatCurrency;
  protected readonly formatDate = formatDate;
}
