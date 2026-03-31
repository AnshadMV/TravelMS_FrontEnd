import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';

@Component({
    selector: 'app-toast',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      <div *ngFor="let toast of toastService.toasts()"
           class="rounded-lg shadow-lg border p-4 flex gap-3 backdrop-blur-md items-start pointer-events-auto transition-all animate-fade-in-up"
           [ngClass]="{
             'bg-green-500/10 border-green-500/20 text-green-400': toast.type === 'success',
             'bg-red-500/10 border-red-500/20 text-red-400': toast.type === 'error',
             'bg-amber-500/10 border-amber-500/20 text-amber-400': toast.type === 'warning',
             'bg-blue-500/10 border-blue-500/20 text-blue-400': toast.type === 'info'
           }">
        <span class="material-symbols-rounded text-xl mt-0.5">
          {{ toast.type === 'success' ? 'check_circle' : 
             toast.type === 'error' ? 'error' : 
             toast.type === 'warning' ? 'warning' : 'info' }}
        </span>
        <div class="flex-1">
          <h4 class="font-semibold text-sm">{{ toast.title }}</h4>
          <p *ngIf="toast.message" class="text-xs opacity-80 mt-1 leading-relaxed">{{ toast.message }}</p>
        </div>
        <button (click)="toastService.remove(toast.id)" class="opacity-50 hover:opacity-100 transition-opacity">
          <span class="material-symbols-rounded text-lg">close</span>
        </button>
      </div>
    </div>
  `,
    styles: [`
    @keyframes fadeInUp {
      from { transform: translateY(100%); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    .animate-fade-in-up { animation: fadeInUp 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards; }
  `]
})
export class Toast {
    toastService = inject(ToastService);
}
