import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonDialog } from '../../shared/components/common/common-dialog';
import { ConfirmDialog } from '../../shared/components/common/confirm-dialog';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../shared/services/toast.service';

interface VendorSummary {
  id: string;
  name: string;
  vendorType: string;
  phone: string;
  rating: number;
  isActive: boolean;
}

interface VendorDetail extends VendorSummary {
  email?: string;
}

@Component({
  selector: 'app-tenant-vendors-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CommonDialog, ConfirmDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="space-y-6 p-4">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Vendors Directory</div>
          <h1 class="mt-2 text-3xl font-extrabold tracking-tight tenant-title">Partner vendors and service contacts</h1>
          <p class="mt-2 max-w-3xl text-sm tenant-muted">
            Manage transport, hotel, and activity providers with a reusable workspace styled to match tenant settings.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <label class="relative min-w-[16rem]">
            <span class="material-symbols-rounded pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base tenant-muted">search</span>
            <input class="tenant-input h-11 pl-11 pr-4 text-sm"
                   type="search"
                   [value]="search()"
                   (input)="search.set(($any($event.target).value || '').trim())"
                   placeholder="Search vendors" />
          </label>
          <button type="button" class="tenant-primary-button px-5 py-3 text-sm font-semibold" (click)="openCreateDialog()">
            <span class="material-symbols-rounded text-base">add_business</span>
            Add Vendor
          </button>
        </div>
      </div>

      <div class="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_23rem]">
        <article class="tenant-card p-6">
          <div class="flex items-center justify-between gap-3">
            <div>
              <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Vendor List</div>
              <h2 class="mt-2 text-xl font-extrabold tenant-title">Live records from vendor APIs</h2>
            </div>
            <span class="tenant-chip-accent px-3 py-2 text-xs font-semibold">{{ filteredVendors().length }}</span>
          </div>

          <div class="mt-6 overflow-hidden rounded-[1.8rem] border border-[var(--tenant-border)]">
            <div class="tenant-table-header grid grid-cols-[minmax(0,1.2fr)_10rem_9rem_8rem] gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em]">
              <span>Vendor</span>
              <span>Type</span>
              <span>Rating</span>
              <span>Status</span>
            </div>
            <button type="button"
                    *ngFor="let vendor of filteredVendors()"
                    class="grid w-full grid-cols-[minmax(0,1.2fr)_10rem_9rem_8rem] gap-3 border-t border-[var(--tenant-border)] px-4 py-4 text-left text-sm transition hover:bg-white/85"
                    (click)="selectVendor(vendor.id)">
              <span>
                <span class="block font-semibold tenant-title">{{ vendor.name }}</span>
                <span class="mt-1 block tenant-muted">{{ vendor.phone }}</span>
              </span>
              <span class="tenant-muted">{{ vendor.vendorType }}</span>
              <span class="tenant-muted">{{ vendor.rating || 0 }}/5</span>
              <span class="inline-flex items-center">
                <span class="tenant-chip px-3 py-2 text-xs font-semibold">{{ vendor.isActive ? 'Active' : 'Inactive' }}</span>
              </span>
            </button>
          </div>
        </article>

        <article class="tenant-card p-5">
          <div class="flex items-start justify-between gap-4">
            <div>
              <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Selected Vendor</div>
              <h2 class="mt-2 text-2xl font-extrabold tenant-title">{{ selectedVendor()?.name || 'No vendor selected' }}</h2>
              <div class="mt-1 text-sm tenant-muted">{{ selectedVendor()?.vendorType || 'Select a vendor from the table' }}</div>
            </div>
            <div class="tenant-icon-badge h-12 w-12 text-[1.2rem]">
              <span class="material-symbols-rounded">storefront</span>
            </div>
          </div>

          <div *ngIf="selectedVendor(); else emptyVendor" class="mt-5 space-y-4">
            <div class="tenant-card-soft rounded-[1.4rem] p-4">
              <div class="grid gap-3 sm:grid-cols-2">
                <div>
                  <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Phone</div>
                  <div class="mt-1 text-sm font-semibold tenant-title">{{ selectedVendor()?.phone }}</div>
                </div>
                <div>
                  <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Rating</div>
                  <div class="mt-1 text-sm font-semibold tenant-title">{{ selectedVendor()?.rating || 0 }}/5</div>
                </div>
                <div>
                  <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Status</div>
                  <div class="mt-1 text-sm font-semibold tenant-title">{{ selectedVendor()?.isActive ? 'Active' : 'Inactive' }}</div>
                </div>
                <div>
                  <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Email</div>
                  <div class="mt-1 text-sm font-semibold tenant-title">{{ selectedVendor()?.email || 'Not provided' }}</div>
                </div>
              </div>
            </div>
            <div class="grid gap-3">
              <button type="button" class="tenant-primary-button px-4 py-3 text-sm font-semibold" (click)="openEditDialog()">Edit Vendor</button>
              <button type="button" class="tenant-secondary-button px-4 py-3 text-sm font-semibold" (click)="toggleSelectedVendor()">Toggle Active</button>
              <button type="button" class="tenant-secondary-button px-4 py-3 text-sm font-semibold text-rose-600" (click)="showDeleteDialog.set(true)">Delete Vendor</button>
            </div>
          </div>

          <ng-template #emptyVendor>
            <div class="mt-10 rounded-[1.5rem] border border-dashed border-[var(--tenant-border)] px-4 py-10 text-center text-sm tenant-muted">
              Vendor details will appear once records are loaded.
            </div>
          </ng-template>
        </article>
      </div>
    </section>

    <app-common-dialog
      [visible]="showVendorDialog()"
      [title]="vendorMode() === 'create' ? 'Create vendor' : 'Update vendor'"
      subtitle="This dialog maps to /api/vendors create and update endpoints."
      eyebrow="Vendor Form"
      maxWidth="3xl"
      headerVariant="light"
      (closed)="showVendorDialog.set(false)">
      <form [formGroup]="vendorForm" (ngSubmit)="submitVendor()" class="grid gap-5 p-6 lg:grid-cols-2">
        <label class="tenant-form-field">
          <span>Name</span>
          <input class="tenant-input h-12 px-4" type="text" formControlName="name" />
        </label>
        <label class="tenant-form-field" *ngIf="vendorMode() === 'create'">
          <span>Vendor Type Id</span>
          <input class="tenant-input h-12 px-4" type="number" min="1" formControlName="vendorTypeId" />
        </label>
        <label class="tenant-form-field">
          <span>Phone</span>
          <input class="tenant-input h-12 px-4" type="text" formControlName="phone" />
        </label>
        <label class="tenant-form-field">
          <span>Email</span>
          <input class="tenant-input h-12 px-4" type="email" formControlName="email" />
        </label>
        <label class="tenant-form-field lg:col-span-2" *ngIf="vendorMode() === 'edit'">
          <span>Rating</span>
          <input class="tenant-input h-12 px-4" type="number" min="0" max="5" step="0.1" formControlName="rating" />
        </label>
        <div class="flex justify-end gap-3 lg:col-span-2">
          <button type="button" class="tenant-secondary-button px-5 py-3 text-sm font-semibold" (click)="showVendorDialog.set(false)">Cancel</button>
          <button type="submit" class="tenant-primary-button px-5 py-3 text-sm font-semibold" [disabled]="vendorForm.invalid">
            {{ vendorMode() === 'create' ? 'Create vendor' : 'Save vendor' }}
          </button>
        </div>
      </form>
    </app-common-dialog>

    <app-confirm-dialog
      [visible]="showDeleteDialog()"
      title="Delete vendor?"
      message="This will remove the vendor and refresh the vendor list."
      confirmLabel="Delete"
      variant="danger"
      (cancelled)="showDeleteDialog.set(false)"
      (confirmed)="deleteSelectedVendor()"></app-confirm-dialog>
  `
})
export class TenantVendorsPage {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly vendors = signal<VendorSummary[]>([]);
  readonly vendorDetails = signal<Record<string, VendorDetail>>({});
  readonly selectedVendorId = signal<string | null>(null);
  readonly search = signal('');
  readonly showVendorDialog = signal(false);
  readonly showDeleteDialog = signal(false);
  readonly vendorMode = signal<'create' | 'edit'>('create');

  readonly filteredVendors = computed(() => {
    const query = this.search().toLowerCase();
    if (!query) {
      return this.vendors();
    }

    return this.vendors().filter(item =>
      item.name.toLowerCase().includes(query) ||
      item.vendorType.toLowerCase().includes(query) ||
      item.phone.toLowerCase().includes(query)
    );
  });

  readonly selectedVendor = computed<VendorDetail | null>(() => {
    const id = this.selectedVendorId();
    if (!id) {
      return null;
    }

    const detail = this.vendorDetails()[id];
    if (detail) {
      return detail;
    }

    const summary = this.vendors().find(item => item.id === id);
    return summary ? { ...summary } : null;
  });

  readonly vendorForm = this.fb.group({
    name: ['', Validators.required],
    vendorTypeId: [1, [Validators.required, Validators.min(1)]],
    phone: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    rating: [4, [Validators.min(0), Validators.max(5)]]
  });

  constructor() {
    this.loadVendors();

    effect(() => {
      const list = this.filteredVendors();
      const selected = this.selectedVendorId();
      if (!list.length) {
        this.selectedVendorId.set(null);
        return;
      }

      const next = list.some(item => item.id === selected) ? selected : list[0].id;
      if (!next) {
        return;
      }

      if (next !== selected) {
        this.selectedVendorId.set(next);
      }

      if (!this.vendorDetails()[next]) {
        this.loadVendorDetail(next);
      }
    });
  }

  loadVendors(): void {
    this.api.get<VendorSummary[]>('/api/vendors/getAll').subscribe({
      next: response => {
        this.vendors.set(response.data || []);
      },
      error: () => this.toast.error('Vendors', 'Unable to load vendor list.')
    });
  }

  loadVendorDetail(vendorId: string): void {
    this.api.get<VendorDetail>(`/api/vendors/${vendorId}/getById`).subscribe({
      next: response => {
        this.vendorDetails.update(map => ({
          ...map,
          [vendorId]: response.data
        }));
      },
      error: () => this.toast.error('Vendors', 'Unable to load vendor details.')
    });
  }

  selectVendor(vendorId: string): void {
    this.selectedVendorId.set(vendorId);
    this.loadVendorDetail(vendorId);
  }

  openCreateDialog(): void {
    this.vendorMode.set('create');
    this.vendorForm.reset({
      name: '',
      vendorTypeId: 1,
      phone: '',
      email: '',
      rating: 4
    });
    this.showVendorDialog.set(true);
  }

  openEditDialog(): void {
    const selected = this.selectedVendor();
    if (!selected) {
      return;
    }

    this.vendorMode.set('edit');
    this.vendorForm.reset({
      name: selected.name,
      vendorTypeId: 1,
      phone: selected.phone,
      email: selected.email || '',
      rating: selected.rating || 0
    });
    this.showVendorDialog.set(true);
  }

  submitVendor(): void {
    if (this.vendorForm.invalid) {
      this.vendorForm.markAllAsTouched();
      return;
    }

    const value = this.vendorForm.getRawValue();
    if (this.vendorMode() === 'create') {
      this.api.post<string>('/api/vendors/create', {
        name: value.name || '',
        vendorTypeId: Number(value.vendorTypeId || 1),
        phone: value.phone || '',
        email: value.email || ''
      }).subscribe({
        next: response => {
          this.toast.success('Vendors', response.message || 'Vendor created.');
          this.showVendorDialog.set(false);
          this.loadVendors();
        },
        error: () => this.toast.error('Vendors', 'Unable to create vendor.')
      });
      return;
    }

    const vendorId = this.selectedVendorId();
    if (!vendorId) {
      return;
    }

    this.api.put<null>(`/api/vendors/${vendorId}/update`, {
      name: value.name || '',
      phone: value.phone || '',
      email: value.email || '',
      rating: Number(value.rating || 0)
    }).subscribe({
      next: response => {
        this.toast.success('Vendors', response.message || 'Vendor updated.');
        this.showVendorDialog.set(false);
        this.loadVendors();
        this.loadVendorDetail(vendorId);
      },
      error: () => this.toast.error('Vendors', 'Unable to update vendor.')
    });
  }

  toggleSelectedVendor(): void {
    const vendorId = this.selectedVendorId();
    if (!vendorId) {
      return;
    }

    this.api.patch<null>(`/api/vendors/${vendorId}/toggle`, {}).subscribe({
      next: response => {
        this.toast.success('Vendors', response.message || 'Vendor status toggled.');
        this.loadVendors();
        this.loadVendorDetail(vendorId);
      },
      error: () => this.toast.error('Vendors', 'Unable to toggle vendor status.')
    });
  }

  deleteSelectedVendor(): void {
    const vendorId = this.selectedVendorId();
    if (!vendorId) {
      return;
    }

    this.api.delete<null>(`/api/vendors/${vendorId}/delete`).subscribe({
      next: response => {
        this.toast.success('Vendors', response.message || 'Vendor deleted.');
        this.showDeleteDialog.set(false);
        this.loadVendors();
      },
      error: () => this.toast.error('Vendors', 'Unable to delete vendor.')
    });
  }
}
