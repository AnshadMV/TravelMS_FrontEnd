import { CommonModule } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';

@Component({
  selector: 'app-common-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="visible" class="fixed inset-0 z-[210] flex items-center justify-center p-3">
      <div class="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" (click)="close()"></div>

      <div class="relative w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
           [class.max-w-xl]="maxWidth === 'xl'"
           [class.max-w-2xl]="maxWidth === '2xl'"
           [class.max-w-3xl]="maxWidth === '3xl'"
           [class.max-w-4xl]="maxWidth === '4xl'"
           [class.max-w-5xl]="maxWidth === '5xl'"
           style="animation: commonDialogIn 0.18s cubic-bezier(0.34,1.56,0.64,1) both;">
        <div class="flex items-start justify-between border-b px-5 py-4"
             [class.border-slate-200]="headerVariant === 'dark'"
             [class.border-gray-200]="headerVariant === 'light'"
             [class.bg-gradient-to-r]="headerVariant === 'dark'"
             [class.from-slate-900]="headerVariant === 'dark'"
             [class.via-slate-800]="headerVariant === 'dark'"
             [class.to-indigo-950]="headerVariant === 'dark'"
             [class.bg-gray-50]="headerVariant === 'light'">
          <div>
            <p *ngIf="eyebrow"
               class="text-xs font-semibold uppercase tracking-[0.28em]"
               [class.text-purple-200]="headerVariant === 'dark'"
               [class.text-blue-600]="headerVariant === 'light'">
              {{ eyebrow }}
            </p>
            <h2 class="mt-1.5 text-xl font-black tracking-tight"
                [class.text-white]="headerVariant === 'dark'"
                [class.text-gray-800]="headerVariant === 'light'">
              {{ title }}
            </h2>
            <p *ngIf="subtitle"
               class="mt-1 text-xs"
               [class.text-slate-300]="headerVariant === 'dark'"
               [class.text-gray-500]="headerVariant === 'light'">
              {{ subtitle }}
            </p>
          </div>
          <button (click)="close()"
                  class="rounded-full p-2 transition"
                  [class.bg-white/10]="headerVariant === 'dark'"
                  [class.text-white]="headerVariant === 'dark'"
                  [class.hover:bg-white/20]="headerVariant === 'dark'"
                  [class.bg-gray-200]="headerVariant === 'light'"
                  [class.text-gray-600]="headerVariant === 'light'"
                  [class.hover:bg-gray-300]="headerVariant === 'light'">
            <span class="material-symbols-rounded text-base">close</span>
          </button>
        </div>

        <div class="max-h-[85vh] overflow-y-auto">
          <ng-content></ng-content>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes commonDialogIn {
      from { opacity: 0; transform: scale(0.94) translateY(12px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }
  `]
})
export class CommonDialog {
  @Input() visible = false;
  @Input() title = 'Dialog';
  @Input() subtitle = '';
  @Input() eyebrow = '';
  @Input() maxWidth: 'xl' | '2xl' | '3xl' | '4xl' | '5xl' = '2xl';
  @Input() headerVariant: 'dark' | 'light' = 'dark';

  @Output() closed = new EventEmitter<void>();

  @HostListener('document:keydown.escape')
  handleEscape() {
    if (this.visible) {
      this.close();
    }
  }

  close() {
    this.closed.emit();
  }
}
