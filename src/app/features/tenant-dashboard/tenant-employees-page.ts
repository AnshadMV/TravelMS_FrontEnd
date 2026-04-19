import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { CommonDialog } from '../../shared/components/common/common-dialog';
import { ConfirmDialog } from '../../shared/components/common/confirm-dialog';
import { TenantDashboardActions } from '../../store/features/tenant-dashboard/actions';
import { AttendanceRecord, EmployeeDetail } from '../../store/features/tenant-dashboard/models';
import {
  selectAllEmployees,
  selectAllPayrolls,
  selectAttendanceByEmployeeId,
  selectEmployeeDetailsMap,
  selectEmployeesLoading
} from '../../store/features/tenant-dashboard/selectors';
import { TenantLineChart, TenantSparkline } from './tenant-dashboard.ui';
import { formatCurrency, formatDate, formatNumber } from './tenant-dashboard.utils';

@Component({
  selector: 'app-tenant-employees-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CommonDialog, ConfirmDialog, TenantSparkline, TenantLineChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="space-y-6 p-4">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Employees</div>
          <h1 class="mt-2 text-3xl font-extrabold tracking-tight tenant-title">Headcount, attendance, and payroll</h1>
          <p class="mt-2 max-w-3xl text-sm tenant-muted">
            Built for tenant operations teams who need one place to manage employee records, mark attendance, and track payroll payout status.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <label class="relative min-w-[16rem]">
            <span class="material-symbols-rounded pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base tenant-muted">search</span>
            <input class="tenant-input h-11 pl-11 pr-4 text-sm"
                   type="search"
                   [value]="search()"
                   (input)="search.set(($any($event.target).value || '').trim())"
                   placeholder="Search employees" />
          </label>
          <button type="button" class="tenant-primary-button px-5 py-3 text-sm font-semibold" (click)="openCreateEmployeeDialog()">
            <span class="material-symbols-rounded text-base">person_add</span>
            Add Employee
          </button>
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article *ngFor="let metric of metrics(); let index = index" class="tenant-card overflow-hidden p-5">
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
          <div class="mt-4">
            <app-tenant-sparkline [values]="metric.sparkline" [seed]="metric.label + index"></app-tenant-sparkline>
          </div>
        </article>
      </div>

      <div class="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_23rem]">
        <article class="tenant-card p-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Payroll Signal</div>
              <h2 class="mt-2 text-xl font-extrabold tenant-title">Monthly payroll versus attendance</h2>
            </div>
            <button type="button" class="tenant-secondary-button px-4 py-2 text-sm font-semibold" (click)="refreshEmployees()">
              <span class="material-symbols-rounded text-base">refresh</span>
              Refresh
            </button>
          </div>
          <div class="mt-6">
            <app-tenant-line-chart
              [labels]="chartData().labels"
              [primary]="chartData().primary"
              [secondary]="chartData().secondary"
              primaryLabel="Payroll"
              [highlightIndex]="highlightIndex()"
              seed="employees"></app-tenant-line-chart>
          </div>
        </article>

        <article class="tenant-card p-5">
          <div class="flex items-start justify-between gap-4">
            <div>
              <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Selected Employee</div>
              <h2 class="mt-2 text-2xl font-extrabold tenant-title">{{ selectedEmployee()?.name || 'No employee selected' }}</h2>
              <div class="mt-1 text-sm tenant-muted">{{ selectedEmployee()?.role || 'Select a row to inspect details' }}</div>
            </div>
            <div class="tenant-icon-badge h-12 w-12 text-[1.2rem]">
              <span class="material-symbols-rounded">badge</span>
            </div>
          </div>

          <div *ngIf="selectedEmployee(); else emptyEmployee" class="mt-5 space-y-4">
            <div class="tenant-card-soft rounded-[1.4rem] p-4">
              <div class="grid gap-3 sm:grid-cols-2">
                <div>
                  <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Email</div>
                  <div class="mt-1 text-sm font-semibold tenant-title">{{ selectedEmployee()?.email }}</div>
                </div>
                <div>
                  <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Phone</div>
                  <div class="mt-1 text-sm font-semibold tenant-title">{{ selectedEmployee()?.phone }}</div>
                </div>
                <div>
                  <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Salary</div>
                  <div class="mt-1 text-sm font-semibold tenant-title">{{ formatCurrency(selectedEmployee()?.salary || 0) }}</div>
                </div>
                <div>
                  <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Created</div>
                  <div class="mt-1 text-sm font-semibold tenant-title">{{ formatDate(selectedEmployee()?.createdOn) }}</div>
                </div>
              </div>
            </div>

            <div class="grid gap-3">
              <button type="button" class="tenant-primary-button px-4 py-3 text-sm font-semibold" (click)="openEditEmployeeDialog()">Edit Employee</button>
              <button type="button" class="tenant-secondary-button px-4 py-3 text-sm font-semibold" (click)="openAttendanceDialog()">Mark Attendance</button>
              <button type="button" class="tenant-secondary-button px-4 py-3 text-sm font-semibold" (click)="openPayrollDialog()">Create Payroll</button>
              <button type="button" class="tenant-secondary-button px-4 py-3 text-sm font-semibold" (click)="toggleSelectedEmployee()">Toggle Active</button>
              <button type="button" class="tenant-secondary-button px-4 py-3 text-sm font-semibold text-rose-600" (click)="showDeleteDialog.set(true)">Delete Employee</button>
            </div>

            <div class="tenant-card-soft rounded-[1.4rem] p-4">
              <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Attendance window</div>
              <div class="mt-2 text-sm tenant-title">{{ attendanceRangeLabel() }}</div>
              <div class="mt-2 flex flex-wrap gap-2">
                <span class="tenant-chip px-3 py-2 text-xs font-semibold" *ngFor="let chip of attendanceSummary()">{{ chip }}</span>
              </div>
            </div>
          </div>

          <ng-template #emptyEmployee>
            <div class="mt-10 rounded-[1.5rem] border border-dashed border-[var(--tenant-border)] px-4 py-10 text-center text-sm tenant-muted">
              Employee details will appear once the list endpoint returns data.
            </div>
          </ng-template>
        </article>
      </div>

      <article class="tenant-card p-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Employee Directory</div>
            <h2 class="mt-2 text-xl font-extrabold tenant-title">Live employee records</h2>
          </div>
          <span class="tenant-chip-accent px-3 py-2 text-xs font-semibold">{{ filteredEmployees().length }} employees</span>
        </div>

        <div class="mt-6 overflow-hidden rounded-[1.8rem] border border-[var(--tenant-border)]">
          <div class="tenant-table-header grid grid-cols-[minmax(0,1.2fr)_12rem_12rem_8rem] gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em]">
            <span>Name</span>
            <span>Role</span>
            <span>Contact</span>
            <span>Status</span>
          </div>
          <button type="button"
                  *ngFor="let employee of filteredEmployees()"
                  class="grid w-full grid-cols-[minmax(0,1.2fr)_12rem_12rem_8rem] gap-3 border-t border-[var(--tenant-border)] px-4 py-4 text-left text-sm transition hover:bg-white/85"
                  (click)="selectEmployee(employee.id)">
            <span>
              <span class="block font-semibold tenant-title">{{ employee.name }}</span>
              <span class="mt-1 block tenant-muted">{{ employee.email }}</span>
            </span>
            <span class="tenant-muted">{{ employee.role }}</span>
            <span class="tenant-muted">{{ employee.phone }}</span>
            <span class="inline-flex items-center">
              <span class="tenant-chip px-3 py-2 text-xs font-semibold">{{ employee.isActive ? 'Active' : 'Inactive' }}</span>
            </span>
          </button>
        </div>
      </article>

      <article class="tenant-card p-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Payroll</div>
            <h2 class="mt-2 text-xl font-extrabold tenant-title">Year-to-date payroll records</h2>
          </div>
          <span class="tenant-chip px-4 py-2 text-sm font-semibold">{{ currentYear }} payroll cycle</span>
        </div>

        <div class="mt-6 overflow-hidden rounded-[1.8rem] border border-[var(--tenant-border)]">
          <div class="tenant-table-header grid grid-cols-[minmax(0,1.1fr)_7rem_7rem_9rem_9rem_9rem] gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em]">
            <span>Employee</span>
            <span>Month</span>
            <span>Year</span>
            <span>Net</span>
            <span>Paid On</span>
            <span>Action</span>
          </div>
          <div *ngIf="payrolls().length; else emptyPayrolls">
            <div *ngFor="let payroll of payrolls()" class="grid grid-cols-[minmax(0,1.1fr)_7rem_7rem_9rem_9rem_9rem] gap-3 border-t border-[var(--tenant-border)] px-4 py-4 text-sm">
              <span class="font-semibold tenant-title">{{ payroll.employeeName }}</span>
              <span class="tenant-muted">{{ monthLabel(payroll.month) }}</span>
              <span class="tenant-muted">{{ payroll.year }}</span>
              <span class="tenant-muted">{{ formatCurrency(payroll.netSalary) }}</span>
              <span class="tenant-muted">{{ payroll.paidOn ? formatDate(payroll.paidOn) : 'Pending' }}</span>
              <span>
                <button type="button"
                        class="tenant-chip px-3 py-2 text-xs font-semibold"
                        [disabled]="!!payroll.paidOn"
                        (click)="markPayrollPaid(payroll.id)">
                  {{ payroll.paidOn ? 'Settled' : 'Mark Paid' }}
                </button>
              </span>
            </div>
          </div>
          <ng-template #emptyPayrolls>
            <div class="px-4 py-10 text-center text-sm tenant-muted">Payroll data will appear after the first payroll sync.</div>
          </ng-template>
        </div>
      </article>
    </section>

    <app-common-dialog
      [visible]="showEmployeeDialog()"
      [title]="employeeMode() === 'create' ? 'Create employee' : 'Update employee'"
      subtitle="The dialog maps directly to the employee create and update APIs."
      eyebrow="Employee Form"
      maxWidth="3xl"
      headerVariant="light"
      (closed)="showEmployeeDialog.set(false)">
      <form [formGroup]="employeeForm" (ngSubmit)="submitEmployee()" class="grid gap-5 p-6 lg:grid-cols-2">
        <label class="tenant-form-field">
          <span>Name</span>
          <input class="tenant-input h-12 px-4" type="text" formControlName="name" />
        </label>
        <label class="tenant-form-field" *ngIf="employeeMode() === 'create'">
          <span>Role Id</span>
          <input class="tenant-input h-12 px-4" type="number" min="1" formControlName="roleId" />
        </label>
        <label class="tenant-form-field">
          <span>Phone</span>
          <input class="tenant-input h-12 px-4" type="text" formControlName="phone" />
        </label>
        <label class="tenant-form-field">
          <span>Email</span>
          <input class="tenant-input h-12 px-4" type="email" formControlName="email" />
        </label>
        <label class="tenant-form-field lg:col-span-2">
          <span>Salary</span>
          <input class="tenant-input h-12 px-4" type="number" min="0" formControlName="salary" />
        </label>
        <div class="flex justify-end gap-3 lg:col-span-2">
          <button type="button" class="tenant-secondary-button px-5 py-3 text-sm font-semibold" (click)="showEmployeeDialog.set(false)">Cancel</button>
          <button type="submit" class="tenant-primary-button px-5 py-3 text-sm font-semibold" [disabled]="employeeForm.invalid">
            {{ employeeMode() === 'create' ? 'Create employee' : 'Save employee' }}
          </button>
        </div>
      </form>
    </app-common-dialog>

    <app-common-dialog
      [visible]="showAttendanceDialog()"
      title="Mark Attendance"
      subtitle="Attendance is tracked with status ids 1 = Present, 2 = Absent, 3 = Leave."
      eyebrow="Attendance"
      maxWidth="xl"
      headerVariant="light"
      (closed)="showAttendanceDialog.set(false)">
      <form [formGroup]="attendanceForm" (ngSubmit)="submitAttendance()" class="space-y-4 p-6">
        <label class="tenant-form-field">
          <span>Date</span>
          <input class="tenant-input h-12 px-4" type="date" formControlName="date" />
        </label>
        <label class="tenant-form-field">
          <span>Status</span>
          <select class="tenant-input h-12 px-4" formControlName="statusId">
            <option [value]="1">Present</option>
            <option [value]="2">Absent</option>
            <option [value]="3">Leave</option>
          </select>
        </label>
        <div class="flex justify-end gap-3">
          <button type="button" class="tenant-secondary-button px-5 py-3 text-sm font-semibold" (click)="showAttendanceDialog.set(false)">Cancel</button>
          <button type="submit" class="tenant-primary-button px-5 py-3 text-sm font-semibold" [disabled]="attendanceForm.invalid">Submit attendance</button>
        </div>
      </form>
    </app-common-dialog>

    <app-common-dialog
      [visible]="showPayrollDialog()"
      title="Create Payroll"
      subtitle="Payroll is created for the selected employee and refreshed for the current year."
      eyebrow="Payroll"
      maxWidth="2xl"
      headerVariant="light"
      (closed)="showPayrollDialog.set(false)">
      <form [formGroup]="payrollForm" (ngSubmit)="submitPayroll()" class="grid gap-5 p-6 lg:grid-cols-2">
        <label class="tenant-form-field">
          <span>Month</span>
          <input class="tenant-input h-12 px-4" type="number" min="1" max="12" formControlName="month" />
        </label>
        <label class="tenant-form-field">
          <span>Year</span>
          <input class="tenant-input h-12 px-4" type="number" min="2020" formControlName="year" />
        </label>
        <label class="tenant-form-field">
          <span>Base Salary</span>
          <input class="tenant-input h-12 px-4" type="number" min="0" formControlName="baseSalary" />
        </label>
        <label class="tenant-form-field">
          <span>Deductions</span>
          <input class="tenant-input h-12 px-4" type="number" min="0" formControlName="deductions" />
        </label>
        <div class="flex justify-end gap-3 lg:col-span-2">
          <button type="button" class="tenant-secondary-button px-5 py-3 text-sm font-semibold" (click)="showPayrollDialog.set(false)">Cancel</button>
          <button type="submit" class="tenant-primary-button px-5 py-3 text-sm font-semibold" [disabled]="payrollForm.invalid">Create payroll</button>
        </div>
      </form>
    </app-common-dialog>

    <app-confirm-dialog
      [visible]="showDeleteDialog()"
      title="Delete employee?"
      message="This removes the employee from the tenant workspace and refreshes the employee directory."
      confirmLabel="Delete"
      variant="danger"
      (cancelled)="showDeleteDialog.set(false)"
      (confirmed)="deleteSelectedEmployee()"></app-confirm-dialog>
  `
})
export class TenantEmployeesPage {
  private readonly store = inject(Store);
  private readonly fb = inject(FormBuilder);
  readonly currentYear = new Date().getFullYear();

  readonly employees = this.store.selectSignal(selectAllEmployees);
  readonly payrolls = this.store.selectSignal(selectAllPayrolls);
  readonly employeeDetails = this.store.selectSignal(selectEmployeeDetailsMap);
  readonly attendanceMap = this.store.selectSignal(selectAttendanceByEmployeeId);
  readonly loading = this.store.selectSignal(selectEmployeesLoading);

  readonly search = signal('');
  readonly selectedEmployeeId = signal<string | null>(null);
  readonly showEmployeeDialog = signal(false);
  readonly showAttendanceDialog = signal(false);
  readonly showPayrollDialog = signal(false);
  readonly showDeleteDialog = signal(false);
  readonly employeeMode = signal<'create' | 'edit'>('create');

  readonly filteredEmployees = computed(() => {
    const query = this.search().toLowerCase();
    if (!query) {
      return this.employees();
    }

    return this.employees().filter(item =>
      item.name.toLowerCase().includes(query) ||
      item.email.toLowerCase().includes(query) ||
      item.role.toLowerCase().includes(query)
    );
  });

  readonly selectedEmployee = computed<EmployeeDetail | null>(() => {
    const selectedId = this.selectedEmployeeId();
    if (!selectedId) {
      return null;
    }

    const detail = this.employeeDetails()[selectedId];
    if (detail) {
      return detail;
    }

    const summary = this.employees().find(item => item.id === selectedId);
    if (!summary) {
      return null;
    }

    return {
      ...summary,
      salary: 0,
      createdOn: ''
    };
  });

  readonly selectedAttendance = computed<AttendanceRecord[]>(() => {
    const selectedId = this.selectedEmployeeId();
    return selectedId ? (this.attendanceMap()[selectedId] || []) : [];
  });

  readonly metrics = computed(() => {
    const employees = this.employees();
    const activeCount = employees.filter(item => item.isActive).length;
    const paidPayrollValue = this.payrolls().reduce((sum, item) => sum + Number(item.netSalary || 0), 0);
    const presentAttendance = this.selectedAttendance().filter(item => (item.status || '').toLowerCase().includes('present')).length;

    return [
      {
        label: 'Employees',
        value: formatNumber(employees.length),
        helper: `${activeCount} currently active`,
        icon: 'groups',
        sparkline: employees.map((_, index) => index + 1).slice(-6)
      },
      {
        label: 'Active',
        value: formatNumber(activeCount),
        helper: 'Toggleable via employee patch API',
        icon: 'person_check',
        sparkline: employees.filter(item => item.isActive).map((_, index) => index + 1).slice(-6)
      },
      {
        label: 'Attendance',
        value: formatNumber(presentAttendance),
        helper: `${this.selectedAttendance().length} marks for selected employee`,
        icon: 'event_available',
        sparkline: this.selectedAttendance().map((_, index) => index + 1).slice(-6)
      },
      {
        label: 'Payroll',
        value: formatCurrency(paidPayrollValue),
        helper: `${this.payrolls().length} records in ${this.currentYear}`,
        icon: 'payments',
        sparkline: this.payrolls().map(item => item.netSalary).slice(0, 6)
      }
    ];
  });

  readonly chartData = computed(() => {
    const primary = Array.from({ length: 12 }, (_, index) =>
      this.payrolls()
        .filter(item => item.month === index + 1 && item.year === this.currentYear)
        .reduce((sum, item) => sum + Number(item.netSalary || 0), 0)
    );

    const currentMonth = new Date().getMonth() + 1;
    const attendanceValue = this.selectedAttendance().length;
    const secondary = Array.from({ length: 12 }, (_, index) => index + 1 === currentMonth ? attendanceValue : 0);

    return {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      primary,
      secondary
    };
  });

  readonly highlightIndex = computed(() => new Date().getMonth());

  readonly employeeForm = this.fb.group({
    name: ['', Validators.required],
    roleId: [1, [Validators.required, Validators.min(1)]],
    phone: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    salary: [25000, [Validators.required, Validators.min(0)]]
  });

  readonly attendanceForm = this.fb.group({
    date: [this.todayValue(), Validators.required],
    statusId: [1, Validators.required]
  });

  readonly payrollForm = this.fb.group({
    month: [new Date().getMonth() + 1, [Validators.required, Validators.min(1), Validators.max(12)]],
    year: [this.currentYear, [Validators.required, Validators.min(2020)]],
    baseSalary: [25000, [Validators.required, Validators.min(0)]],
    deductions: [0, [Validators.required, Validators.min(0)]]
  });

  constructor() {
    this.refreshEmployees();

    effect(() => {
      const employees = this.filteredEmployees();
      const selectedId = this.selectedEmployeeId();
      if (!employees.length) {
        this.selectedEmployeeId.set(null);
        return;
      }

      const nextId = employees.some(item => item.id === selectedId) ? selectedId : employees[0].id;
      if (!nextId) {
        return;
      }

      if (nextId !== selectedId) {
        this.selectedEmployeeId.set(nextId);
      }

      this.loadEmployeeData(nextId);
    });
  }

  refreshEmployees(): void {
    this.store.dispatch(TenantDashboardActions.loadEmployees({ force: true }));
    this.store.dispatch(TenantDashboardActions.loadPayroll({ year: this.currentYear }));
  }

  selectEmployee(employeeId: string): void {
    this.selectedEmployeeId.set(employeeId);
    this.loadEmployeeData(employeeId);
  }

  openCreateEmployeeDialog(): void {
    this.employeeMode.set('create');
    this.employeeForm.reset({
      name: '',
      roleId: 1,
      phone: '',
      email: '',
      salary: 25000
    });
    this.showEmployeeDialog.set(true);
  }

  openEditEmployeeDialog(): void {
    const employee = this.selectedEmployee();
    if (!employee) {
      return;
    }

    this.employeeMode.set('edit');
    this.employeeForm.reset({
      name: employee.name,
      roleId: 1,
      phone: employee.phone,
      email: employee.email,
      salary: employee.salary || 0
    });
    this.showEmployeeDialog.set(true);
  }

  submitEmployee(): void {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    const value = this.employeeForm.getRawValue();
    if (this.employeeMode() === 'create') {
      this.store.dispatch(TenantDashboardActions.createEmployee({
        payload: {
          name: value.name || '',
          roleId: Number(value.roleId || 1),
          phone: value.phone || '',
          email: value.email || '',
          salary: Number(value.salary || 0)
        }
      }));
    } else if (this.selectedEmployeeId()) {
      this.store.dispatch(TenantDashboardActions.updateEmployee({
        payload: {
          id: this.selectedEmployeeId() || '',
          name: value.name || '',
          phone: value.phone || '',
          email: value.email || '',
          salary: Number(value.salary || 0)
        }
      }));
    }

    this.showEmployeeDialog.set(false);
  }

  openAttendanceDialog(): void {
    if (!this.selectedEmployeeId()) {
      return;
    }

    this.attendanceForm.reset({
      date: this.todayValue(),
      statusId: 1
    });
    this.showAttendanceDialog.set(true);
  }

  submitAttendance(): void {
    const selectedId = this.selectedEmployeeId();
    if (!selectedId || this.attendanceForm.invalid) {
      return;
    }

    const range = this.attendanceRange();
    const value = this.attendanceForm.getRawValue();
    this.store.dispatch(TenantDashboardActions.markAttendance({
      payload: {
        employeeId: selectedId,
        date: `${value.date}T00:00:00Z`,
        statusId: Number(value.statusId || 1)
      },
      from: range.from,
      to: range.to
    }));
    this.showAttendanceDialog.set(false);
  }

  openPayrollDialog(): void {
    const employee = this.selectedEmployee();
    if (!employee) {
      return;
    }

    this.payrollForm.reset({
      month: new Date().getMonth() + 1,
      year: this.currentYear,
      baseSalary: employee.salary || 25000,
      deductions: 0
    });
    this.showPayrollDialog.set(true);
  }

  submitPayroll(): void {
    const selectedId = this.selectedEmployeeId();
    if (!selectedId || this.payrollForm.invalid) {
      return;
    }

    const value = this.payrollForm.getRawValue();
    this.store.dispatch(TenantDashboardActions.createPayroll({
      payload: {
        employeeId: selectedId,
        month: Number(value.month || 1),
        year: Number(value.year || this.currentYear),
        baseSalary: Number(value.baseSalary || 0),
        deductions: Number(value.deductions || 0)
      }
    }));
    this.showPayrollDialog.set(false);
  }

  toggleSelectedEmployee(): void {
    const selectedId = this.selectedEmployeeId();
    if (!selectedId) {
      return;
    }

    this.store.dispatch(TenantDashboardActions.toggleEmployee({ employeeId: selectedId }));
  }

  deleteSelectedEmployee(): void {
    const selectedId = this.selectedEmployeeId();
    if (!selectedId) {
      return;
    }

    this.store.dispatch(TenantDashboardActions.deleteEmployee({ employeeId: selectedId }));
    this.showDeleteDialog.set(false);
  }

  markPayrollPaid(payrollId: string): void {
    this.store.dispatch(TenantDashboardActions.markPayrollPaid({ payrollId, year: this.currentYear }));
  }

  attendanceRangeLabel(): string {
    const range = this.attendanceRange();
    return `${formatDate(range.from)} to ${formatDate(range.to)}`;
  }

  attendanceSummary(): string[] {
    const records = this.selectedAttendance();
    if (!records.length) {
      return ['No attendance records'];
    }

    const present = records.filter(item => (item.status || '').toLowerCase().includes('present')).length;
    const absent = records.filter(item => (item.status || '').toLowerCase().includes('absent')).length;
    const leave = records.filter(item => (item.status || '').toLowerCase().includes('leave')).length;
    return [`Present ${present}`, `Absent ${absent}`, `Leave ${leave}`];
  }

  monthLabel(month: number): string {
    return new Date(this.currentYear, Math.max(month - 1, 0), 1).toLocaleString('en-US', { month: 'short' });
  }

  private loadEmployeeData(employeeId: string): void {
    this.store.dispatch(TenantDashboardActions.loadEmployeeDetail({ employeeId }));
    const range = this.attendanceRange();
    this.store.dispatch(TenantDashboardActions.loadAttendance({ employeeId, from: range.from, to: range.to }));
  }

  private attendanceRange(): { from: string; to: string } {
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth(), 1);
    const to = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return {
      from: this.toDateValue(from),
      to: this.toDateValue(to)
    };
  }

  private todayValue(): string {
    return this.toDateValue(new Date());
  }

  private toDateValue(date: Date): string {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  protected readonly formatCurrency = formatCurrency;
  protected readonly formatDate = formatDate;
}
