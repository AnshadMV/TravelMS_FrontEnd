import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { CommonDialog } from '../../shared/components/common/common-dialog';
import { ConfirmDialog } from '../../shared/components/common/confirm-dialog';
import { TenantDashboardActions } from '../../store/features/tenant-dashboard/actions';
import { TravelerDetail } from '../../store/features/tenant-dashboard/models';
import {
  selectAllTravelers,
  selectTravelerDetailsMap,
  selectTravelersLoading
} from '../../store/features/tenant-dashboard/selectors';
import { formatDate, maskEmail, trimText } from './tenant-dashboard.utils';

@Component({
  selector: 'app-tenant-travelers-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CommonDialog, ConfirmDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="space-y-6 p-4">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Travelers</div>
          <h1 class="mt-2 text-3xl font-extrabold tracking-tight tenant-title">Traveler profiles and document inventory</h1>
          <p class="mt-2 max-w-3xl text-sm tenant-muted">
            Keep traveler records clean, sync passport details, and attach or remove uploaded documents from a single workspace.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <label class="relative min-w-[16rem]">
            <span class="material-symbols-rounded pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base tenant-muted">search</span>
            <input class="tenant-input h-11 pl-11 pr-4 text-sm"
                   type="search"
                   [value]="search()"
                   (input)="search.set(($any($event.target).value || '').trim())"
                   placeholder="Search travelers" />
          </label>
          <button type="button" class="tenant-primary-button px-5 py-3 text-sm font-semibold" (click)="openCreateDialog()">
            <span class="material-symbols-rounded text-base">person_add</span>
            Add Traveler
          </button>
        </div>
      </div>

      <div class="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_24rem]">
        <article class="tenant-card p-6">
          <div class="flex items-center justify-between gap-3">
            <div>
              <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Traveler Directory</div>
              <h2 class="mt-2 text-xl font-extrabold tenant-title">Profiles synced from traveler APIs</h2>
            </div>
            <span class="tenant-chip-accent px-3 py-2 text-xs font-semibold">{{ filteredTravelers().length }}</span>
          </div>

          <div class="mt-6 overflow-hidden rounded-[1.8rem] border border-[var(--tenant-border)]">
            <div class="tenant-table-header grid grid-cols-[minmax(0,1.2fr)_11rem_10rem] gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em]">
              <span>Name</span>
              <span>Phone</span>
              <span>Created</span>
            </div>
            <button type="button"
                    *ngFor="let traveler of filteredTravelers()"
                    class="grid w-full grid-cols-[minmax(0,1.2fr)_11rem_10rem] gap-3 border-t border-[var(--tenant-border)] px-4 py-4 text-left text-sm transition hover:bg-white/85"
                    (click)="selectTraveler(traveler.id)">
              <span>
                <span class="block font-semibold tenant-title">{{ traveler.name }}</span>
                <span class="mt-1 block tenant-muted">{{ traveler.email }}</span>
              </span>
              <span class="tenant-muted">{{ traveler.phone }}</span>
              <span class="tenant-muted">{{ formatDate(traveler.createdOn) }}</span>
            </button>
          </div>
        </article>

        <article class="tenant-card overflow-hidden">
          <div class="tenant-traveler-banner"></div>
          <div class="px-6 pb-6">
            <div class="-mt-10 flex items-start justify-between gap-4">
              <div class="flex items-center gap-4">
                <div class="flex h-20 w-20 items-center justify-center rounded-[1.6rem] border border-white/70 bg-white text-2xl font-extrabold text-[var(--tenant-accent-strong)] shadow-lg">
                  {{ initials() }}
                </div>
                <div class="pt-10">
                  <div class="text-2xl font-extrabold tenant-title">{{ selectedTraveler()?.name || 'No traveler selected' }}</div>
                  <div class="mt-1 text-sm tenant-muted">{{ maskEmail(selectedTraveler()?.email) }}</div>
                </div>
              </div>
              <div class="pt-10 flex gap-2">
                <button type="button" class="tenant-secondary-button h-11 w-11 rounded-[1rem] p-0" (click)="openEditDialog()">
                  <span class="material-symbols-rounded text-base">edit</span>
                </button>
                <button type="button" class="tenant-primary-button h-11 w-11 rounded-[1rem] p-0" (click)="openDocumentDialog()">
                  <span class="material-symbols-rounded text-base">description</span>
                </button>
              </div>
            </div>

            <div *ngIf="selectedTraveler(); else emptyTraveler" class="mt-6 space-y-5">
              <div class="grid gap-3 sm:grid-cols-2">
                <div class="tenant-card-soft rounded-[1.4rem] p-4">
                  <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Phone</div>
                  <div class="mt-2 text-sm font-semibold tenant-title">{{ selectedTraveler()?.phone }}</div>
                </div>
                <div class="tenant-card-soft rounded-[1.4rem] p-4">
                  <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Passport</div>
                  <div class="mt-2 text-sm font-semibold tenant-title">{{ selectedTraveler()?.passportNumber || 'Not provided' }}</div>
                </div>
                <div class="tenant-card-soft rounded-[1.4rem] p-4">
                  <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Birth date</div>
                  <div class="mt-2 text-sm font-semibold tenant-title">{{ formatDate(selectedTraveler()?.dateOfBirth) }}</div>
                </div>
                <div class="tenant-card-soft rounded-[1.4rem] p-4">
                  <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Created</div>
                  <div class="mt-2 text-sm font-semibold tenant-title">{{ formatDate(selectedTraveler()?.createdOn) }}</div>
                </div>
              </div>

              <div class="tenant-card-soft rounded-[1.4rem] p-4">
                <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Traveler profile</div>
                <div class="mt-3 text-sm leading-7 tenant-muted">
                  {{ profileSummary() }}
                </div>
              </div>

              <div class="tenant-card-soft rounded-[1.4rem] p-4">
                <div class="flex items-center justify-between gap-3">
                  <div>
                    <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Documents</div>
                    <div class="mt-1 text-sm font-semibold tenant-title">{{ selectedTraveler()?.documents?.length || 0 }} files</div>
                  </div>
                  <button type="button" class="tenant-chip px-3 py-2 text-xs font-semibold" (click)="openDocumentDialog()">Add document</button>
                </div>
                <div class="mt-4 space-y-3">
                  <div *ngFor="let document of selectedTraveler()?.documents || []"
                       class="rounded-[1.2rem] border border-[var(--tenant-border)] bg-white/80 p-3">
                    <div class="flex items-start justify-between gap-3">
                      <div>
                        <div class="text-sm font-semibold tenant-title">{{ document.documentType }}</div>
                        <div class="mt-1 text-xs tenant-muted break-all">{{ trimText(document.fileUrl, 80) }}</div>
                      </div>
                      <button type="button"
                              class="tenant-chip px-3 py-2 text-xs font-semibold text-rose-600"
                              (click)="removeDocument(document.id)">
                        Remove
                      </button>
                    </div>
                  </div>
                  <div *ngIf="!(selectedTraveler()?.documents || []).length" class="text-sm tenant-muted">
                    No uploaded documents for this traveler yet.
                  </div>
                </div>
              </div>

              <div class="grid gap-3">
                <button type="button" class="tenant-primary-button px-4 py-3 text-sm font-semibold" (click)="openEditDialog()">Edit traveler</button>
                <button type="button" class="tenant-secondary-button px-4 py-3 text-sm font-semibold" (click)="openDocumentDialog()">Add document</button>
                <button type="button" class="tenant-secondary-button px-4 py-3 text-sm font-semibold text-rose-600" (click)="showDeleteDialog.set(true)">Delete traveler</button>
              </div>
            </div>

            <ng-template #emptyTraveler>
              <div class="mt-10 rounded-[1.5rem] border border-dashed border-[var(--tenant-border)] px-4 py-10 text-center text-sm tenant-muted">
                Traveler details will appear here after the first selection.
              </div>
            </ng-template>
          </div>
        </article>
      </div>
    </section>

    <app-common-dialog
      [visible]="showTravelerDialog()"
      [title]="travelerMode() === 'create' ? 'Create traveler' : 'Update traveler'"
      subtitle="The dialog feeds the traveler create and update APIs."
      eyebrow="Traveler Form"
      maxWidth="3xl"
      headerVariant="light"
      (closed)="showTravelerDialog.set(false)">
      <form [formGroup]="travelerForm" (ngSubmit)="submitTraveler()" class="grid gap-5 p-6 lg:grid-cols-2">
        <label class="tenant-form-field">
          <span>Name</span>
          <input class="tenant-input h-12 px-4" type="text" formControlName="name" />
        </label>
        <label class="tenant-form-field">
          <span>Phone</span>
          <input class="tenant-input h-12 px-4" type="text" formControlName="phone" />
        </label>
        <label class="tenant-form-field">
          <span>Email</span>
          <input class="tenant-input h-12 px-4" type="email" formControlName="email" />
        </label>
        <label class="tenant-form-field">
          <span>Passport Number</span>
          <input class="tenant-input h-12 px-4" type="text" formControlName="passportNumber" />
        </label>
        <label class="tenant-form-field lg:col-span-2">
          <span>Date of Birth</span>
          <input class="tenant-input h-12 px-4" type="date" formControlName="dateOfBirth" />
        </label>
        <div class="flex justify-end gap-3 lg:col-span-2">
          <button type="button" class="tenant-secondary-button px-5 py-3 text-sm font-semibold" (click)="showTravelerDialog.set(false)">Cancel</button>
          <button type="submit" class="tenant-primary-button px-5 py-3 text-sm font-semibold" [disabled]="travelerForm.invalid">
            {{ travelerMode() === 'create' ? 'Create traveler' : 'Save traveler' }}
          </button>
        </div>
      </form>
    </app-common-dialog>

    <app-common-dialog
      [visible]="showDocumentDialog()"
      title="Add Traveler Document"
      subtitle="Attach a document reference to the selected traveler."
      eyebrow="Traveler Documents"
      maxWidth="2xl"
      headerVariant="light"
      (closed)="showDocumentDialog.set(false)">
      <form [formGroup]="documentForm" (ngSubmit)="submitDocument()" class="grid gap-5 p-6">
        <label class="tenant-form-field">
          <span>Document Type Id</span>
          <input class="tenant-input h-12 px-4" type="number" min="1" formControlName="documentTypeId" />
        </label>
        <label class="tenant-form-field">
          <span>File URL</span>
          <input class="tenant-input h-12 px-4" type="url" formControlName="fileUrl" />
        </label>
        <div class="flex justify-end gap-3">
          <button type="button" class="tenant-secondary-button px-5 py-3 text-sm font-semibold" (click)="showDocumentDialog.set(false)">Cancel</button>
          <button type="submit" class="tenant-primary-button px-5 py-3 text-sm font-semibold" [disabled]="documentForm.invalid">Add document</button>
        </div>
      </form>
    </app-common-dialog>

    <app-confirm-dialog
      [visible]="showDeleteDialog()"
      title="Delete traveler?"
      message="This removes the traveler profile and refreshes the traveler directory."
      confirmLabel="Delete"
      variant="danger"
      (cancelled)="showDeleteDialog.set(false)"
      (confirmed)="deleteSelectedTraveler()"></app-confirm-dialog>
  `
})
export class TenantTravelersPage {
  private readonly store = inject(Store);
  private readonly fb = inject(FormBuilder);

  readonly travelers = this.store.selectSignal(selectAllTravelers);
  readonly details = this.store.selectSignal(selectTravelerDetailsMap);
  readonly loading = this.store.selectSignal(selectTravelersLoading);

  readonly search = signal('');
  readonly selectedTravelerId = signal<string | null>(null);
  readonly travelerMode = signal<'create' | 'edit'>('create');
  readonly showTravelerDialog = signal(false);
  readonly showDocumentDialog = signal(false);
  readonly showDeleteDialog = signal(false);

  readonly filteredTravelers = computed(() => {
    const query = this.search().toLowerCase();
    if (!query) {
      return this.travelers();
    }

    return this.travelers().filter(item =>
      item.name.toLowerCase().includes(query) ||
      item.email.toLowerCase().includes(query) ||
      item.phone.toLowerCase().includes(query)
    );
  });

  readonly selectedTraveler = computed<TravelerDetail | null>(() => {
    const selectedId = this.selectedTravelerId();
    if (!selectedId) {
      return null;
    }

    const detail = this.details()[selectedId];
    if (detail) {
      return detail;
    }

    const summary = this.travelers().find(item => item.id === selectedId);
    if (!summary) {
      return null;
    }

    return {
      ...summary,
      passportNumber: '',
      dateOfBirth: '',
      documents: []
    };
  });

  readonly travelerForm = this.fb.group({
    name: ['', Validators.required],
    phone: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    passportNumber: [''],
    dateOfBirth: ['', Validators.required]
  });

  readonly documentForm = this.fb.group({
    documentTypeId: [1, [Validators.required, Validators.min(1)]],
    fileUrl: ['', [Validators.required]]
  });

  constructor() {
    this.store.dispatch(TenantDashboardActions.loadTravelers({ force: true }));

    effect(() => {
      const travelers = this.filteredTravelers();
      const selectedId = this.selectedTravelerId();
      if (!travelers.length) {
        this.selectedTravelerId.set(null);
        return;
      }

      const nextId = travelers.some(item => item.id === selectedId) ? selectedId : travelers[0].id;
      if (!nextId) {
        return;
      }

      if (nextId !== selectedId) {
        this.selectedTravelerId.set(nextId);
      }

      this.store.dispatch(TenantDashboardActions.loadTravelerDetail({ travelerId: nextId }));
    });
  }

  selectTraveler(travelerId: string): void {
    this.selectedTravelerId.set(travelerId);
    this.store.dispatch(TenantDashboardActions.loadTravelerDetail({ travelerId }));
  }

  openCreateDialog(): void {
    this.travelerMode.set('create');
    this.travelerForm.reset({
      name: '',
      phone: '',
      email: '',
      passportNumber: '',
      dateOfBirth: this.todayValue()
    });
    this.showTravelerDialog.set(true);
  }

  openEditDialog(): void {
    const traveler = this.selectedTraveler();
    if (!traveler) {
      return;
    }

    this.travelerMode.set('edit');
    this.travelerForm.reset({
      name: traveler.name,
      phone: traveler.phone,
      email: traveler.email,
      passportNumber: traveler.passportNumber,
      dateOfBirth: traveler.dateOfBirth ? traveler.dateOfBirth.slice(0, 10) : this.todayValue()
    });
    this.showTravelerDialog.set(true);
  }

  submitTraveler(): void {
    if (this.travelerForm.invalid) {
      this.travelerForm.markAllAsTouched();
      return;
    }

    const value = this.travelerForm.getRawValue();
    if (this.travelerMode() === 'create') {
      this.store.dispatch(TenantDashboardActions.createTraveler({
        payload: {
          name: value.name || '',
          phone: value.phone || '',
          email: value.email || '',
          passportNumber: value.passportNumber || '',
          dateOfBirth: `${value.dateOfBirth}T00:00:00Z`
        }
      }));
    } else if (this.selectedTravelerId()) {
      this.store.dispatch(TenantDashboardActions.updateTraveler({
        payload: {
          id: this.selectedTravelerId() || '',
          name: value.name || '',
          phone: value.phone || '',
          email: value.email || '',
          passportNumber: value.passportNumber || ''
        }
      }));
    }

    this.showTravelerDialog.set(false);
  }

  openDocumentDialog(): void {
    if (!this.selectedTravelerId()) {
      return;
    }

    this.documentForm.reset({
      documentTypeId: 1,
      fileUrl: ''
    });
    this.showDocumentDialog.set(true);
  }

  submitDocument(): void {
    const travelerId = this.selectedTravelerId();
    if (!travelerId || this.documentForm.invalid) {
      return;
    }

    const value = this.documentForm.getRawValue();
    this.store.dispatch(TenantDashboardActions.addTravelerDocument({
      payload: {
        travelerId,
        documentTypeId: Number(value.documentTypeId || 1),
        fileUrl: value.fileUrl || ''
      }
    }));
    this.showDocumentDialog.set(false);
  }

  removeDocument(documentId: string): void {
    const travelerId = this.selectedTravelerId();
    if (!travelerId) {
      return;
    }

    this.store.dispatch(TenantDashboardActions.removeTravelerDocument({ travelerId, documentId }));
  }

  deleteSelectedTraveler(): void {
    const travelerId = this.selectedTravelerId();
    if (!travelerId) {
      return;
    }

    this.store.dispatch(TenantDashboardActions.deleteTraveler({ travelerId }));
    this.showDeleteDialog.set(false);
  }

  initials(): string {
    const name = this.selectedTraveler()?.name || 'Traveler';
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join('');
  }

  profileSummary(): string {
    const traveler = this.selectedTraveler();
    if (!traveler) {
      return 'Traveler profile details will appear after selection.';
    }

    return trimText(
      `${traveler.name} can be contacted via ${traveler.email}. Passport number ${traveler.passportNumber || 'is not available yet'}, and the traveler record was created on ${formatDate(traveler.createdOn)}.`,
      180
    );
  }

  private todayValue(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = `${now.getMonth() + 1}`.padStart(2, '0');
    const day = `${now.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  protected readonly formatDate = formatDate;
  protected readonly maskEmail = maskEmail;
  protected readonly trimText = trimText;
}
