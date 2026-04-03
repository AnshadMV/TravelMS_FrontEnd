import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { Sidebar } from './sidebar';
import { Topbar } from './topbar';
import { Toast } from '../toast/toast';
import { selectIsTenantUser } from '../../../store/features/auth/selectors';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, Sidebar, Topbar, Toast, NgClass],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex overflow-hidden"
         [ngClass]="isTenantUser() ? 'bg-slate-100 text-slate-900' : 'bg-navy-900 text-white'">
      <app-sidebar class="w-72 flex-shrink-0 border-r"
                   [ngClass]="isTenantUser() ? 'border-slate-200 bg-white' : 'border-navy-800 bg-navy-950'"></app-sidebar>
      
      <div class="flex-1 flex flex-col h-screen overflow-hidden">
        <app-topbar class="h-16 border-b"
                    [ngClass]="isTenantUser() ? 'border-slate-200 bg-white' : 'border-navy-800 bg-navy-950'"></app-topbar>
        
        <main class="flex-1 overflow-x-hidden overflow-y-auto p-6 relative"
              [ngClass]="isTenantUser() ? 'bg-[linear-gradient(180deg,#f8fbff_0%,#eef5ff_100%)]' : 'bg-navy-900'">
          <router-outlet></router-outlet>
        </main>
      </div>
      
      <app-toast></app-toast>
    </div>
  `
})
export class Layout {
  private store = inject(Store);
  isTenantUser = this.store.selectSignal(selectIsTenantUser);
}
