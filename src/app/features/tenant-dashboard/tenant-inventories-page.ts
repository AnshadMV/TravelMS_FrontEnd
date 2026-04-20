import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonDialog } from '../../shared/components/common/common-dialog';
import { ConfirmDialog } from '../../shared/components/common/confirm-dialog';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../shared/services/toast.service';
import { formatCurrency, formatNumber } from './tenant-dashboard.utils';

interface InventoryItem {
  id: string;
  name: string;
  inventoryType: string;
  vendorName: string;
  capacity: number;
  basePrice: number;
  isActive: boolean;
}

@Component({
  selector: 'app-tenant-inventories-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CommonDialog, ConfirmDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="space-y-6 p-4">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Inventory Workspace</div>
          <h1 class="mt-2 text-3xl font-extrabold tracking-tight tenant-title">Vendor inventories and base pricing</h1>
          <p class="mt-2 max-w-3xl text-sm tenant-muted">
            Track vendor-linked assets, capacities, and base prices with reusable cards and compact responsive tables.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <label class="relative min-w-[16rem]">
            <span class="material-symbols-rounded pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base tenant-muted">search</span>
            <input class="tenant-input h-11 pl-11 pr-4 text-sm"
                   type="search"
                   [value]="search()"
                   (input)="search.set(($any($event.target).value || '').trim())"
                   placeholder="Search inventories" />
          </label>
          <button type="button" class="tenant-primary-button px-5 py-3 text-sm font-semibold" (click)="openCreateDialog()">
            <span class="material-symbols-rounded text-base">inventory</span>
            Add Inventory
          </button>
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article *ngFor="let metric of metrics()" class="tenant-card overflow-hidden p-5">
          <div class="flex items-start justify-between gap-4">
            <div>
              <div class="text-xs font-semibold uppercase tracking-[0.22em] tenant-muted">{{ metric.label }}</div>
              <div class="mt-3 text-[2rem] font-extrabold tracking-tight tenant-title">{{ metric.value }}</div>
              <div class="mt-2 text-sm tenant-muted">{{ metric.helper }}</div>
            </div>
            <div class="tenant-icon-badge h-12 w-12 text-[1.2rem]">
              <span class="material-symbols-rounded">{{ metric.icon }}</span>
            </div>
          </div>
        </article>
      </div>

      <article class="tenant-card p-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Inventory Directory</div>
            <h2 class="mt-2 text-xl font-extrabold tenant-title">Assets synced from vendor inventory APIs</h2>
          </div>
          <span class="tenant-chip-accent px-3 py-2 text-xs font-semibold">{{ filteredInventories().length }}</span>
        </div>

        <div class="mt-6 overflow-hidden rounded-[1.8rem] border border-[var(--tenant-border)]">
          <div class="tenant-table-header grid grid-cols-[minmax(0,1.05fr)_10rem_10rem_8rem_8rem_8rem] gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em]">
            <span>Name</span>
            <span>Type</span>
            <span>Vendor</span>
            <span>Capacity</span>
            <span>Price</span>
            <span>Action</span>
          </div>
          <div *ngIf="filteredInventories().length; else emptyState">
            <div *ngFor="let item of filteredInventories()"
                 class="grid grid-cols-[minmax(0,1.05fr)_10rem_10rem_8rem_8rem_8rem] gap-3 border-t border-[var(--tenant-border)] px-4 py-4 text-sm">
              <span>
                <span class="block font-semibold tenant-title">{{ item.name }}</span>
                <span class="mt-1 block tenant-muted">{{ item.isActive ? 'Active' : 'Inactive' }}</span>
              </span>
              <span class="tenant-muted">{{ item.inventoryType }}</span>
              <span class="tenant-muted">{{ item.vendorName }}</span>
              <span class="tenant-muted">{{ formatNumber(item.capacity) }}</span>
              <span class="tenant-muted">{{ formatCurrency(item.basePrice) }}</span>
              <span>
                <button type="button"
                        class="tenant-chip px-3 py-2 text-xs font-semibold text-rose-600"
                        (click)="confirmDelete(item.id)">
                  Delete
                </button>
              </span>
            </div>
          </div>
          <ng-template #emptyState>
            <div class="px-4 py-10 text-center text-sm tenant-muted">Inventory data will appear after first sync.</div>
          </ng-template>
        </div>
      </article>
    </section>

    <app-common-dialog
      [visible]="showInventoryDialog()"
      title="Create inventory item"
      subtitle="This form posts to /api/vendors/inventory/create."
      eyebrow="Inventory Form"
      maxWidth="3xl"
      headerVariant="light"
      (closed)="showInventoryDialog.set(false)">
      <form [formGroup]="inventoryForm" (ngSubmit)="submitInventory()" class="grid gap-5 p-6 lg:grid-cols-2">
        <label class="tenant-form-field">
          <span>Vendor Id</span>
          <input class="tenant-input h-12 px-4" type="text" formControlName="vendorId" />
        </label>
        <label class="tenant-form-field">
          <span>Name</span>
          <input class="tenant-input h-12 px-4" type="text" formControlName="name" />
        </label>
        <label class="tenant-form-field">
          <span>Inventory Type Id</span>
          <input class="tenant-input h-12 px-4" type="number" min="1" formControlName="inventoryTypeId" />
        </label>
        <label class="tenant-form-field">
          <span>Capacity</span>
          <input class="tenant-input h-12 px-4" type="number" min="1" formControlName="capacity" />
        </label>
        <label class="tenant-form-field lg:col-span-2">
          <span>Base Price</span>
          <input class="tenant-input h-12 px-4" type="number" min="0" formControlName="basePrice" />
        </label>
        <div class="flex justify-end gap-3 lg:col-span-2">
          <button type="button" class="tenant-secondary-button px-5 py-3 text-sm font-semibold" (click)="showInventoryDialog.set(false)">Cancel</button>
          <button type="submit" class="tenant-primary-button px-5 py-3 text-sm font-semibold" [disabled]="inventoryForm.invalid">Create item</button>
        </div>
      </form>
    </app-common-dialog>

    <app-confirm-dialog
      [visible]="showDeleteDialog()"
      title="Delete inventory item?"
      message="This will remove the inventory item and reload the list."
      confirmLabel="Delete"
      variant="danger"
      (cancelled)="showDeleteDialog.set(false)"
      (confirmed)="deleteSelected()"></app-confirm-dialog>
  `
})
export class TenantInventoriesPage {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly inventories = signal<InventoryItem[]>([]);
  readonly search = signal('');
  readonly selectedDeleteId = signal<string | null>(null);
  readonly showInventoryDialog = signal(false);
  readonly showDeleteDialog = signal(false);

  readonly filteredInventories = computed(() => {
    const query = this.search().toLowerCase();
    if (!query) {
      return this.inventories();
    }

    return this.inventories().filter(item =>
      item.name.toLowerCase().includes(query) ||
      item.vendorName.toLowerCase().includes(query) ||
      item.inventoryType.toLowerCase().includes(query)
    );
  });

  readonly metrics = computed(() => {
    const rows = this.filteredInventories();
    const totalCapacity = rows.reduce((sum, row) => sum + Number(row.capacity || 0), 0);
    const avgPrice = rows.length ? rows.reduce((sum, row) => sum + Number(row.basePrice || 0), 0) / rows.length : 0;
    const active = rows.filter(row => row.isActive).length;

    return [
      { label: 'Inventory', value: formatNumber(rows.length), helper: 'Total listed items', icon: 'inventory_2' },
      { label: 'Active', value: formatNumber(active), helper: 'Currently active', icon: 'check_circle' },
      { label: 'Capacity', value: formatNumber(totalCapacity), helper: 'Combined seats or units', icon: 'groups' },
      { label: 'Average Price', value: formatCurrency(avgPrice), helper: 'Across filtered rows', icon: 'payments' }
    ];
  });

  readonly inventoryForm = this.fb.group({
    vendorId: ['', Validators.required],
    name: ['', Validators.required],
    inventoryTypeId: [1, [Validators.required, Validators.min(1)]],
    capacity: [50, [Validators.required, Validators.min(1)]],
    basePrice: [1000, [Validators.required, Validators.min(0)]]
  });

  constructor() {
    this.loadInventories();

    effect(() => {
      if (!this.filteredInventories().length) {
        this.selectedDeleteId.set(null);
      }
    });
  }

  loadInventories(): void {
    this.api.get<InventoryItem[]>('/api/vendors/inventory/getAll').subscribe({
      next: response => this.inventories.set(response.data || []),
      error: () => this.toast.error('Inventory', 'Unable to load inventory.')
    });
  }

  openCreateDialog(): void {
    this.inventoryForm.reset({
      vendorId: '',
      name: '',
      inventoryTypeId: 1,
      capacity: 50,
      basePrice: 1000
    });
    this.showInventoryDialog.set(true);
  }

  submitInventory(): void {
    if (this.inventoryForm.invalid) {
      this.inventoryForm.markAllAsTouched();
      return;
    }

    const value = this.inventoryForm.getRawValue();
    this.api.post<string>('/api/vendors/inventory/create', {
      vendorId: value.vendorId || '',
      name: value.name || '',
      inventoryTypeId: Number(value.inventoryTypeId || 1),
      capacity: Number(value.capacity || 0),
      basePrice: Number(value.basePrice || 0)
    }).subscribe({
      next: response => {
        this.toast.success('Inventory', response.message || 'Inventory item created.');
        this.showInventoryDialog.set(false);
        this.loadInventories();
      },
      error: () => this.toast.error('Inventory', 'Unable to create inventory item.')
    });
  }

  confirmDelete(itemId: string): void {
    this.selectedDeleteId.set(itemId);
    this.showDeleteDialog.set(true);
  }

  deleteSelected(): void {
    const itemId = this.selectedDeleteId();
    if (!itemId) {
      return;
    }

    this.api.delete<null>(`/api/vendors/inventory/${itemId}/delete`).subscribe({
      next: response => {
        this.toast.success('Inventory', response.message || 'Inventory item deleted.');
        this.showDeleteDialog.set(false);
        this.loadInventories();
      },
      error: () => this.toast.error('Inventory', 'Unable to delete inventory item.')
    });
  }

  protected readonly formatCurrency = formatCurrency;
  protected readonly formatNumber = formatNumber;
}
