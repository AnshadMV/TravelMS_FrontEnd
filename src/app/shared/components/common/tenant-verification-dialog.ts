import { CommonModule } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, OnChanges, Output, SimpleChanges, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-tenant-verification-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div *ngIf="visible" class="fixed inset-0 z-[210] flex items-center justify-center p-3">
      <div class="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" (click)="close()"></div>

      <div class="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
           style="animation: tenantVerificationIn 0.18s cubic-bezier(0.34,1.56,0.64,1) both;">
        <div class="flex items-start justify-between border-b border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 px-5 py-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.28em] text-purple-200">Tenant Verification</p>
            <h2 class="mt-1.5 text-xl font-black tracking-tight text-white">{{ tenant?.name || 'Tenant' }}</h2>
            <p class="mt-1 text-xs text-slate-300">Platform verification uses one request only.</p>
          </div>
          <button (click)="close()" class="rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20">
            <span class="material-symbols-rounded text-base">close</span>
          </button>
        </div>

        <div class="p-5">
          <section>
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Platform Request</h3>
                <p class="mt-1 text-base font-bold text-slate-900">Submit verification details</p>
              </div>
              <span class="rounded-full px-3 py-1 text-xs font-semibold"
                    [class.bg-emerald-50]="verificationRequested()"
                    [class.text-emerald-700]="verificationRequested()"
                    [class.bg-slate-100]="!verificationRequested()"
                    [class.text-slate-500]="!verificationRequested()">
                {{ verificationRequested() ? 'Requested' : 'Pending' }}
              </span>
            </div>

            <form [formGroup]="verifyForm" (ngSubmit)="submitVerificationRequest()" class="mt-4 space-y-3">
              <div class="grid gap-3 sm:grid-cols-2">
                <label class="block">
                  <span class="mb-1 block text-sm font-semibold text-slate-700">Email</span>
                  <input formControlName="email" type="email" class="w-full rounded-2xl border border-slate-300 px-3.5 py-2.5 text-sm text-black outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-200" placeholder="tenant@company.com">
                </label>

                <label class="block">
                  <span class="mb-1 block text-sm font-semibold text-slate-700">Phone Number</span>
                  <input formControlName="phoneNumber" type="text" class="w-full rounded-2xl border border-slate-300 px-3.5 py-2.5 text-sm text-black outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-200" placeholder="+91 9876543210">
                </label>

                <label class="block">
                  <span class="mb-1 block text-sm font-semibold text-slate-700">Document Type</span>
                  <input formControlName="documentType" type="text" class="w-full rounded-2xl border border-slate-300 px-3.5 py-2.5 text-sm text-black outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-200" placeholder="Trade License">
                </label>

                <label class="block">
                  <span class="mb-1 block text-sm font-semibold text-slate-700">Document Expiry</span>
                  <input formControlName="documentExpiry" type="date" class="w-full rounded-2xl border border-slate-300 px-3.5 py-2.5 text-sm text-black outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-200">
                </label>
              </div>

              <label class="block relative">
                <span class="mb-1 block text-sm font-semibold text-slate-700">Verification Level</span>
                <button type="button"
                        (click)="toggleLevelMenu($event)"
                        class="flex w-full items-center justify-between rounded-2xl border border-slate-300 bg-white px-3.5 py-2.5 text-left outline-none transition hover:border-purple-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200">
                  <div>
                    <p class="text-[11px] uppercase tracking-[0.18em] text-slate-500">Selected Level</p>
                    <p class="mt-1 text-sm font-semibold text-slate-900">{{ selectedVerificationLevelLabel() }}</p>
                  </div>
                  <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-100 text-violet-700 transition"
                        [class.rotate-180]="levelMenuOpen()">
                    <span class="material-symbols-rounded text-[18px]">expand_more</span>
                  </span>
                </button>

                <div *ngIf="levelMenuOpen()" class="absolute left-0 right-0 top-[calc(100%+0.45rem)] z-30 overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-2xl shadow-violet-100">
                  <button type="button"
                          *ngFor="let level of verificationLevels"
                          (click)="selectVerificationLevel(level.id)"
                          class="flex w-full items-center justify-between border-b border-slate-100 px-4 py-3 text-left transition last:border-b-0 hover:bg-violet-50"
                          [class.bg-violet-50]="verifyForm.value.verificationLevel === level.id">
                    <div>
                      <p class="text-sm font-semibold text-slate-900">{{ level.name }}</p>
                      <p class="mt-0.5 text-[11px] uppercase tracking-[0.18em] text-slate-500">Level ID {{ level.id }}</p>
                    </div>
                    <span *ngIf="verifyForm.value.verificationLevel === level.id" class="material-symbols-rounded text-violet-600">check</span>
                  </button>
                </div>
              </label>

              <label class="block">
                <span class="mb-1 block text-sm font-semibold text-slate-700">Document URL</span>
                <input formControlName="documentUrl" type="url" class="w-full rounded-2xl border border-slate-300 px-3.5 py-2.5 text-sm text-black outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-200" placeholder="https://example.com/document.pdf">
              </label>

              <label class="block">
                <span class="mb-1 block text-sm font-semibold text-slate-700">Verification Text</span>
                <textarea formControlName="verificationText" rows="3" class="w-full rounded-2xl border border-slate-300 px-3.5 py-2.5 text-sm text-black outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-200" placeholder="Add optional notes for the verification team."></textarea>
              </label>

              <div class="rounded-2xl border border-purple-100 bg-purple-50 px-3.5 py-2.5 text-xs text-purple-700">
                This flow sends only <span class="font-semibold">POST /api/platform/tenants/{{ tenant?.id }}/verify</span> for platform verification.
              </div>

              <div class="flex justify-end gap-3">
                <button type="button" (click)="close()" class="rounded-2xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                  Close
                </button>
                <button type="submit"
                        [disabled]="verifyLoading() || verifyForm.invalid || !tenant?.id"
                        class="inline-flex items-center gap-2 rounded-2xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-purple-200 transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60">
                  <span class="material-symbols-rounded text-base" [class.animate-spin]="verifyLoading()">{{ verifyLoading() ? 'sync' : 'verified_user' }}</span>
                  {{ verifyLoading() ? 'Submitting...' : 'Verify Tenant' }}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes tenantVerificationIn {
      from { opacity: 0; transform: scale(0.94) translateY(12px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }
  `]
})
export class TenantVerificationDialog implements OnChanges {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  @Input() visible = false;
  @Input() tenant: any = null;

  @Output() closed = new EventEmitter<void>();
  @Output() completed = new EventEmitter<void>();

  verifyLoading = signal(false);
  verificationRequested = signal(false);
  levelMenuOpen = signal(false);
  verificationLevels = [
    { id: 1, name: 'Basic' },
    { id: 2, name: 'Business' },
    { id: 3, name: 'Enterprise' }
  ];

  verifyForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    phoneNumber: [''],
    documentUrl: [''],
    documentType: [''],
    documentExpiry: [''],
    verificationLevel: [1, Validators.required],
    verificationText: ['']
  });

  ngOnChanges(changes: SimpleChanges) {
    if (changes['tenant'] || changes['visible']) {
      this.resetForms();
    }
  }

  @HostListener('document:click')
  handleDocumentClick() {
    this.levelMenuOpen.set(false);
  }

  tenantEmail(): string {
    return this.tenant?.adminEmail || this.tenant?.email || this.tenant?.createdByEmail || '';
  }

  toggleLevelMenu(event: Event) {
    event.stopPropagation();
    this.levelMenuOpen.update(open => !open);
  }

  selectVerificationLevel(levelId: number) {
    this.verifyForm.patchValue({ verificationLevel: levelId });
    this.levelMenuOpen.set(false);
  }

  selectedVerificationLevelLabel(): string {
    const current = this.verificationLevels.find(level => level.id === this.verifyForm.value.verificationLevel);
    return current ? `${current.id} - ${current.name}` : 'Choose a level';
  }

  submitVerificationRequest() {
    if (this.verifyForm.invalid || !this.tenant?.id) {
      this.verifyForm.markAllAsTouched();
      return;
    }

    this.verifyLoading.set(true);
    this.api.post(`/api/platform/tenants/${this.tenant.id}/verify`, this.buildVerifyPayload()).subscribe({
      next: (res: any) => {
        this.toast.success('Verification Started', res.message || 'Tenant verification request submitted.');
        this.verificationRequested.set(true);
        this.verifyLoading.set(false);
        this.completed.emit();
        this.close();
      },
      error: (err) => {
        this.toast.error('Verification Failed', err.error?.message || 'Failed to submit tenant verification request.');
        this.verifyLoading.set(false);
      }
    });
  }

  close() {
    this.levelMenuOpen.set(false);
    this.closed.emit();
  }

  private resetForms() {
    this.verifyLoading.set(false);
    this.verificationRequested.set(!!this.tenant?.isVerified);
    this.levelMenuOpen.set(false);

    this.verifyForm.reset({
      email: this.tenantEmail(),
      phoneNumber: this.tenant?.phoneNumber || '',
      documentUrl: '',
      documentType: '',
      documentExpiry: '',
      verificationLevel: 1,
      verificationText: ''
    });
  }

  private buildVerifyPayload(): FormData {
    const value = this.verifyForm.getRawValue();
    const formData = new FormData();

    formData.append('Email', value.email || '');
    formData.append('PhoneNumber', value.phoneNumber || '');
    formData.append('DocumentUrl', value.documentUrl || '');
    formData.append('DocumentType', value.documentType || '');
    formData.append('DocumentExpiry', value.documentExpiry || '');
    formData.append('VerificationLevel', String(Number(value.verificationLevel || 1)));
    formData.append('VerificationText', value.verificationText || '');

    return formData;
  }
}
