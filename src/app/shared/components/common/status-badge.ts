import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span class="px-2.5 py-1 text-xs font-semibold tracking-wide rounded-full"
          [class.bg-green-500\/10]="status === 'Active' || status === 'Success' || status === 'GET'"
          [class.text-green-500]="status === 'Active' || status === 'Success' || status === 'GET'"
          [class.bg-amber-500\/10]="status === 'Suspended' || status === 'PUT'"
          [class.text-amber-500]="status === 'Suspended' || status === 'PUT'"
          [class.bg-red-500\/10]="status === 'Failed' || status === 'DELETE'"
          [class.text-red-500]="status === 'Failed' || status === 'DELETE'"
          [class.bg-slate-500\/10]="status === 'Inactive' || status === 'Unknown' || status === ''"
          [class.text-slate-400]="status === 'Inactive' || status === 'Unknown' || status === ''"
          [class.bg-blue-500\/10]="status === 'POST'"
          [class.text-blue-500]="status === 'POST'"
          [class.bg-purple-500\/10]="status === 'PATCH'"
          [class.text-purple-500]="status === 'PATCH'">
      {{ status || 'None' }}
    </span>
  `
})
export class StatusBadge {
  @Input() status: string = 'Unknown';
}
