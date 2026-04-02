import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="visible" class="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <!-- Backdrop -->
      <div class="fixed inset-0 bg-gray-900/60 backdrop-blur-sm" (click)="onCancel()"></div>

      <!-- Dialog -->
      <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100"
           style="animation: confirmDialogIn 0.18s cubic-bezier(0.34,1.56,0.64,1) both;">
        <!-- Top accent bar -->
        <div class="h-1 w-full" [ngClass]="accentColor"></div>

        <div class="p-6">
          <!-- Icon -->
          <div class="flex items-center justify-center w-14 h-14 rounded-full mx-auto mb-4"
               [ngClass]="iconBgColor">
            <span class="material-symbols-rounded text-3xl" [ngClass]="iconColor">{{ icon }}</span>
          </div>

          <!-- Title & Message -->
          <h3 class="text-lg font-bold text-gray-900 text-center mb-1">{{ title }}</h3>
          <p class="text-sm text-gray-500 text-center leading-relaxed">{{ message }}</p>

          <!-- Actions -->
          <div class="flex gap-3 mt-6">
            <button
              (click)="onCancel()"
              class="flex-1 px-4 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all">
              {{ cancelLabel }}
            </button>
            <button
              (click)="onConfirm()"
              class="flex-1 px-4 py-2.5 text-sm font-semibold text-white rounded-xl transition-all shadow-sm"
              [ngClass]="confirmBtnColor">
              {{ confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <style>
      @keyframes confirmDialogIn {
        from { opacity: 0; transform: scale(0.88) translateY(12px); }
        to   { opacity: 1; transform: scale(1) translateY(0); }
      }
    </style>
  `
})
export class ConfirmDialog {
  @Input() visible = false;
  @Input() title = 'Are you sure?';
  @Input() message = 'This action cannot be undone.';
  @Input() confirmLabel = 'Confirm';
  @Input() cancelLabel = 'Cancel';
  /** 'danger' | 'warning' | 'info' */
  @Input() variant: 'danger' | 'warning' | 'info' = 'danger';

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  get icon() {
    return { danger: 'delete_forever', warning: 'warning', info: 'info' }[this.variant];
  }
  get accentColor() {
    return { danger: 'bg-red-500', warning: 'bg-amber-400', info: 'bg-blue-500' }[this.variant];
  }
  get iconBgColor() {
    return { danger: 'bg-red-50', warning: 'bg-amber-50', info: 'bg-blue-50' }[this.variant];
  }
  get iconColor() {
    return { danger: 'text-red-500', warning: 'text-amber-500', info: 'text-blue-500' }[this.variant];
  }
  get confirmBtnColor() {
    return { danger: 'bg-red-500 hover:bg-red-600 shadow-red-200', warning: 'bg-amber-500 hover:bg-amber-600 shadow-amber-200', info: 'bg-blue-500 hover:bg-blue-600 shadow-blue-200' }[this.variant];
  }

  onConfirm() { this.confirmed.emit(); }
  onCancel()  { this.cancelled.emit(); }
}
