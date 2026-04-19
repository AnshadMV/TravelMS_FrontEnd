import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of, switchMap, tap } from 'rxjs';
import { AuthActions } from '../auth/actions';
import { ApiService } from '../../../core/services/api.service';
import { getApiErrorMessage } from '../../../core/utils/api-error.utils';
import { ToastService } from '../../../shared/services/toast.service';
import { TenantDashboardActions } from './actions';
import {
  AttendanceRecord,
  EmailOtpDelivery,
  EmployeeDetail,
  EmployeeSummary,
  PayrollRecord,
  StaffDetail,
  StaffSummary,
  TenantPackageDetail,
  TenantPackageSummary,
  TravelerDetail,
  TravelerSummary
} from './models';

@Injectable()
export class TenantDashboardEffects {
  private readonly actions$ = inject(Actions);
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  loadPackages$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.loadPackages),
      exhaustMap(() =>
        this.api.get<TenantPackageSummary[]>('/api/packages/getAll').pipe(
          map(response => TenantDashboardActions.loadPackagesSuccess({ packages: response.data || [] })),
          catchError(error => of(TenantDashboardActions.loadPackagesFailure({ error })))
        )
      )
    )
  );

  loadPackageDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.loadPackageDetail),
      exhaustMap(({ packageId }) =>
        this.api.get<TenantPackageDetail>(`/api/packages/${packageId}/getById`).pipe(
          map(response => TenantDashboardActions.loadPackageDetailSuccess({ packageDetail: response.data })),
          catchError(error => of(TenantDashboardActions.loadPackageDetailFailure({ error })))
        )
      )
    )
  );

  createPackage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.createPackage),
      exhaustMap(({ payload }) =>
        this.api.post<string>('/api/packages/create', payload).pipe(
          map(response => TenantDashboardActions.createPackageSuccess({ message: response.message })),
          catchError(error => of(TenantDashboardActions.createPackageFailure({ error })))
        )
      )
    )
  );

  updatePackage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.updatePackage),
      exhaustMap(({ payload }) =>
        this.api.put<null>(`/api/packages/${payload.id}/update`, {
          name: payload.name,
          description: payload.description,
          basePrice: payload.basePrice,
          durationDays: payload.durationDays
        }).pipe(
          map(response => TenantDashboardActions.updatePackageSuccess({ packageId: payload.id, message: response.message })),
          catchError(error => of(TenantDashboardActions.updatePackageFailure({ error })))
        )
      )
    )
  );

  updatePackageStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.updatePackageStatus),
      exhaustMap(({ packageId, statusId }) =>
        this.api.patch<null>(`/api/packages/${packageId}/status`, statusId).pipe(
          map(response => TenantDashboardActions.updatePackageStatusSuccess({ packageId, message: response.message })),
          catchError(error => of(TenantDashboardActions.updatePackageStatusFailure({ error })))
        )
      )
    )
  );

  deletePackage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.deletePackage),
      exhaustMap(({ packageId }) =>
        this.api.delete<null>(`/api/packages/${packageId}/delete`).pipe(
          map(response => TenantDashboardActions.deletePackageSuccess({ message: response.message })),
          catchError(error => of(TenantDashboardActions.deletePackageFailure({ error })))
        )
      )
    )
  );

  reloadPackages$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        TenantDashboardActions.createPackageSuccess,
        TenantDashboardActions.deletePackageSuccess
      ),
      switchMap(() => [TenantDashboardActions.loadPackages({ force: true })])
    )
  );

  reloadPackageDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        TenantDashboardActions.updatePackageSuccess,
        TenantDashboardActions.updatePackageStatusSuccess
      ),
      switchMap(({ packageId }) => [
        TenantDashboardActions.loadPackages({ force: true }),
        TenantDashboardActions.loadPackageDetail({ packageId })
      ])
    )
  );

  loadEmployees$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.loadEmployees),
      exhaustMap(() =>
        this.api.get<EmployeeSummary[]>('/api/employees/getAll').pipe(
          map(response => TenantDashboardActions.loadEmployeesSuccess({ employees: response.data || [] })),
          catchError(error => of(TenantDashboardActions.loadEmployeesFailure({ error })))
        )
      )
    )
  );

  loadEmployeeDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.loadEmployeeDetail),
      exhaustMap(({ employeeId }) =>
        this.api.get<EmployeeDetail>(`/api/employees/${employeeId}/getById`).pipe(
          map(response => TenantDashboardActions.loadEmployeeDetailSuccess({ employeeDetail: response.data })),
          catchError(error => of(TenantDashboardActions.loadEmployeeDetailFailure({ error })))
        )
      )
    )
  );

  createEmployee$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.createEmployee),
      exhaustMap(({ payload }) =>
        this.api.post<string>('/api/employees/create', payload).pipe(
          map(response => TenantDashboardActions.createEmployeeSuccess({ message: response.message })),
          catchError(error => of(TenantDashboardActions.createEmployeeFailure({ error })))
        )
      )
    )
  );

  updateEmployee$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.updateEmployee),
      exhaustMap(({ payload }) =>
        this.api.put<null>(`/api/employees/${payload.id}/update`, {
          name: payload.name,
          phone: payload.phone,
          email: payload.email,
          salary: payload.salary
        }).pipe(
          map(response => TenantDashboardActions.updateEmployeeSuccess({ employeeId: payload.id, message: response.message })),
          catchError(error => of(TenantDashboardActions.updateEmployeeFailure({ error })))
        )
      )
    )
  );

  toggleEmployee$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.toggleEmployee),
      exhaustMap(({ employeeId }) =>
        this.api.patch<null>(`/api/employees/${employeeId}/toggle`, {}).pipe(
          map(response => TenantDashboardActions.toggleEmployeeSuccess({ message: response.message })),
          catchError(error => of(TenantDashboardActions.toggleEmployeeFailure({ error })))
        )
      )
    )
  );

  deleteEmployee$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.deleteEmployee),
      exhaustMap(({ employeeId }) =>
        this.api.delete<null>(`/api/employees/${employeeId}/delete`).pipe(
          map(response => TenantDashboardActions.deleteEmployeeSuccess({ message: response.message })),
          catchError(error => of(TenantDashboardActions.deleteEmployeeFailure({ error })))
        )
      )
    )
  );

  markAttendance$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.markAttendance),
      exhaustMap(({ payload, from, to }) =>
        this.api.post<null>('/api/employees/attendance/mark', payload).pipe(
          map(response => TenantDashboardActions.markAttendanceSuccess({
            employeeId: payload.employeeId,
            from,
            to,
            message: response.message
          })),
          catchError(error => of(TenantDashboardActions.markAttendanceFailure({ error })))
        )
      )
    )
  );

  loadAttendance$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.loadAttendance),
      exhaustMap(({ employeeId, from, to }) =>
        this.api.get<AttendanceRecord[]>(`/api/employees/${employeeId}/attendance`, { from, to }).pipe(
          map(response => TenantDashboardActions.loadAttendanceSuccess({
            employeeId,
            attendance: response.data || []
          })),
          catchError(error => of(TenantDashboardActions.loadAttendanceFailure({ error })))
        )
      )
    )
  );

  createPayroll$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.createPayroll),
      exhaustMap(({ payload }) =>
        this.api.post<string>('/api/employees/payroll/create', payload).pipe(
          map(response => TenantDashboardActions.createPayrollSuccess({
            year: payload.year,
            month: payload.month,
            message: response.message
          })),
          catchError(error => of(TenantDashboardActions.createPayrollFailure({ error })))
        )
      )
    )
  );

  loadPayroll$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.loadPayroll),
      exhaustMap(({ year, month }) =>
        this.api.get<PayrollRecord[]>('/api/employees/payroll', month ? { year, month } : { year }).pipe(
          map(response => TenantDashboardActions.loadPayrollSuccess({ payrolls: response.data || [] })),
          catchError(error => of(TenantDashboardActions.loadPayrollFailure({ error })))
        )
      )
    )
  );

  markPayrollPaid$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.markPayrollPaid),
      exhaustMap(({ payrollId, year, month }) =>
        this.api.patch<null>(`/api/employees/payroll/${payrollId}/markPaid`, {}).pipe(
          map(response => TenantDashboardActions.markPayrollPaidSuccess({ year, month, message: response.message })),
          catchError(error => of(TenantDashboardActions.markPayrollPaidFailure({ error })))
        )
      )
    )
  );

  reloadEmployees$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        TenantDashboardActions.createEmployeeSuccess,
        TenantDashboardActions.toggleEmployeeSuccess,
        TenantDashboardActions.deleteEmployeeSuccess
      ),
      switchMap(() => [TenantDashboardActions.loadEmployees({ force: true })])
    )
  );

  reloadEmployeeDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.updateEmployeeSuccess),
      switchMap(({ employeeId }) => [
        TenantDashboardActions.loadEmployees({ force: true }),
        TenantDashboardActions.loadEmployeeDetail({ employeeId })
      ])
    )
  );

  reloadAttendanceAfterMark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.markAttendanceSuccess),
      switchMap(({ employeeId, from, to }) => [
        TenantDashboardActions.loadAttendance({ employeeId, from, to })
      ])
    )
  );

  reloadPayrollAfterMutation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        TenantDashboardActions.createPayrollSuccess,
        TenantDashboardActions.markPayrollPaidSuccess
      ),
      switchMap(({ year, month }) => [
        TenantDashboardActions.loadPayroll({ year, month })
      ])
    )
  );

  loadGuides$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.loadGuides),
      exhaustMap(() =>
        this.api.get<StaffSummary[]>('/api/tenant/staff/guides/getAll').pipe(
          map(response => TenantDashboardActions.loadGuidesSuccess({ guides: response.data || [] })),
          catchError(error => of(TenantDashboardActions.loadGuidesFailure({ error })))
        )
      )
    )
  );

  loadStaffTravelers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.loadStaffTravelers),
      exhaustMap(() =>
        this.api.get<StaffSummary[]>('/api/tenant/staff/travelers/getAll').pipe(
          map(response => TenantDashboardActions.loadStaffTravelersSuccess({ travelers: response.data || [] })),
          catchError(error => of(TenantDashboardActions.loadStaffTravelersFailure({ error })))
        )
      )
    )
  );

  loadStaffDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.loadStaffDetail),
      exhaustMap(({ userId }) =>
        this.api.get<StaffDetail>(`/api/tenant/staff/${userId}/staff/getbyId`).pipe(
          map(response => TenantDashboardActions.loadStaffDetailSuccess({ staffDetail: response.data })),
          catchError(error => of(TenantDashboardActions.loadStaffDetailFailure({ error })))
        )
      )
    )
  );

  createGuide$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.createGuide),
      exhaustMap(({ payload }) =>
        this.api.post<string>('/api/tenant/staff/guides/create', payload).pipe(
          map(response => TenantDashboardActions.createGuideSuccess({ message: response.message })),
          catchError(error => of(TenantDashboardActions.createGuideFailure({ error })))
        )
      )
    )
  );

  createStaffTraveler$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.createStaffTraveler),
      exhaustMap(({ payload }) =>
        this.api.post<string>('/api/tenant/staff/travelers/create', payload).pipe(
          map(response => TenantDashboardActions.createStaffTravelerSuccess({ message: response.message })),
          catchError(error => of(TenantDashboardActions.createStaffTravelerFailure({ error })))
        )
      )
    )
  );

  updateStaff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.updateStaff),
      exhaustMap(({ payload }) =>
        this.api.patch<null>(`/api/tenant/staff/${payload.userId}/staff/update`, { phone: payload.phone }).pipe(
          map(response => TenantDashboardActions.updateStaffSuccess({ userId: payload.userId, message: response.message })),
          catchError(error => of(TenantDashboardActions.updateStaffFailure({ error })))
        )
      )
    )
  );

  deleteStaff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.deleteStaff),
      exhaustMap(({ userId }) =>
        this.api.delete<null>(`/api/tenant/staff/${userId}/staff/delete`).pipe(
          map(response => TenantDashboardActions.deleteStaffSuccess({ message: response.message })),
          catchError(error => of(TenantDashboardActions.deleteStaffFailure({ error })))
        )
      )
    )
  );

  toggleStaffActive$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.toggleStaffActive),
      exhaustMap(({ userId }) =>
        this.api.put<null>(`/api/tenant/staff/${userId}/toggle-active`, {}).pipe(
          map(response => TenantDashboardActions.toggleStaffActiveSuccess({ message: response.message })),
          catchError(error => of(TenantDashboardActions.toggleStaffActiveFailure({ error })))
        )
      )
    )
  );

  reloadStaffCollections$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        TenantDashboardActions.createGuideSuccess,
        TenantDashboardActions.createStaffTravelerSuccess,
        TenantDashboardActions.deleteStaffSuccess,
        TenantDashboardActions.toggleStaffActiveSuccess
      ),
      switchMap(() => [
        TenantDashboardActions.loadGuides({ force: true }),
        TenantDashboardActions.loadStaffTravelers({ force: true })
      ])
    )
  );

  reloadStaffDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.updateStaffSuccess),
      switchMap(({ userId }) => [
        TenantDashboardActions.loadGuides({ force: true }),
        TenantDashboardActions.loadStaffTravelers({ force: true }),
        TenantDashboardActions.loadStaffDetail({ userId })
      ])
    )
  );

  loadTravelers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.loadTravelers),
      exhaustMap(() =>
        this.api.get<TravelerSummary[]>('/api/travelers/getAll').pipe(
          map(response => TenantDashboardActions.loadTravelersSuccess({ travelers: response.data || [] })),
          catchError(error => of(TenantDashboardActions.loadTravelersFailure({ error })))
        )
      )
    )
  );

  loadTravelerDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.loadTravelerDetail),
      exhaustMap(({ travelerId }) =>
        this.api.get<TravelerDetail>(`/api/travelers/${travelerId}/getById`).pipe(
          map(response => TenantDashboardActions.loadTravelerDetailSuccess({ travelerDetail: response.data })),
          catchError(error => of(TenantDashboardActions.loadTravelerDetailFailure({ error })))
        )
      )
    )
  );

  createTraveler$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.createTraveler),
      exhaustMap(({ payload }) =>
        this.api.post<string>('/api/travelers/create', payload).pipe(
          map(response => TenantDashboardActions.createTravelerSuccess({ message: response.message })),
          catchError(error => of(TenantDashboardActions.createTravelerFailure({ error })))
        )
      )
    )
  );

  updateTraveler$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.updateTraveler),
      exhaustMap(({ payload }) =>
        this.api.put<null>(`/api/travelers/${payload.id}/update`, {
          name: payload.name,
          phone: payload.phone,
          email: payload.email,
          passportNumber: payload.passportNumber
        }).pipe(
          map(response => TenantDashboardActions.updateTravelerSuccess({ travelerId: payload.id, message: response.message })),
          catchError(error => of(TenantDashboardActions.updateTravelerFailure({ error })))
        )
      )
    )
  );

  deleteTraveler$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.deleteTraveler),
      exhaustMap(({ travelerId }) =>
        this.api.delete<null>(`/api/travelers/${travelerId}/delete`).pipe(
          map(response => TenantDashboardActions.deleteTravelerSuccess({ message: response.message })),
          catchError(error => of(TenantDashboardActions.deleteTravelerFailure({ error })))
        )
      )
    )
  );

  addTravelerDocument$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.addTravelerDocument),
      exhaustMap(({ payload }) =>
        this.api.post<null>(`/api/travelers/${payload.travelerId}/documents/add`, {
          documentTypeId: payload.documentTypeId,
          fileUrl: payload.fileUrl
        }).pipe(
          map(response => TenantDashboardActions.addTravelerDocumentSuccess({ travelerId: payload.travelerId, message: response.message })),
          catchError(error => of(TenantDashboardActions.addTravelerDocumentFailure({ error })))
        )
      )
    )
  );

  removeTravelerDocument$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.removeTravelerDocument),
      exhaustMap(({ travelerId, documentId }) =>
        this.api.delete<null>(`/api/travelers/${travelerId}/documents/${documentId}/remove`).pipe(
          map(response => TenantDashboardActions.removeTravelerDocumentSuccess({ travelerId, message: response.message })),
          catchError(error => of(TenantDashboardActions.removeTravelerDocumentFailure({ error })))
        )
      )
    )
  );

  reloadTravelers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        TenantDashboardActions.createTravelerSuccess,
        TenantDashboardActions.deleteTravelerSuccess
      ),
      switchMap(() => [TenantDashboardActions.loadTravelers({ force: true })])
    )
  );

  reloadTravelerDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        TenantDashboardActions.updateTravelerSuccess,
        TenantDashboardActions.addTravelerDocumentSuccess,
        TenantDashboardActions.removeTravelerDocumentSuccess
      ),
      switchMap(({ travelerId }) => [
        TenantDashboardActions.loadTravelers({ force: true }),
        TenantDashboardActions.loadTravelerDetail({ travelerId })
      ])
    )
  );

  sendEmailOtp$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.sendEmailOtp),
      exhaustMap(() =>
        this.api.post<EmailOtpDelivery>('/api/tenant/email/send-otp', {}).pipe(
          map(response => TenantDashboardActions.sendEmailOtpSuccess({
            otpDelivery: response.data,
            message: response.message
          })),
          catchError(error => of(TenantDashboardActions.sendEmailOtpFailure({ error })))
        )
      )
    )
  );

  verifyEmailOtp$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.verifyEmailOtp),
      exhaustMap(({ otp }) =>
        this.api.post<null>('/api/tenant/email/verify-otp', { otp }).pipe(
          map(response => TenantDashboardActions.verifyEmailOtpSuccess({ message: response.message })),
          catchError(error => of(TenantDashboardActions.verifyEmailOtpFailure({ error })))
        )
      )
    )
  );

  refreshProfileAfterVerification$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.verifyEmailOtpSuccess),
      switchMap(() => [AuthActions.loadProfile({ suppressError: true })])
    )
  );

  packageSuccessToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TenantDashboardActions.createPackageSuccess,
          TenantDashboardActions.updatePackageSuccess,
          TenantDashboardActions.updatePackageStatusSuccess,
          TenantDashboardActions.deletePackageSuccess
        ),
        tap(({ message }) => {
          this.toast.success('Packages updated', message || 'Package changes were saved.');
        })
      ),
    { dispatch: false }
  );

  employeeSuccessToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TenantDashboardActions.createEmployeeSuccess,
          TenantDashboardActions.updateEmployeeSuccess,
          TenantDashboardActions.toggleEmployeeSuccess,
          TenantDashboardActions.deleteEmployeeSuccess,
          TenantDashboardActions.markAttendanceSuccess,
          TenantDashboardActions.createPayrollSuccess,
          TenantDashboardActions.markPayrollPaidSuccess
        ),
        tap(({ message }) => {
          this.toast.success('Employees updated', message || 'Employee data was saved.');
        })
      ),
    { dispatch: false }
  );

  staffSuccessToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TenantDashboardActions.createGuideSuccess,
          TenantDashboardActions.createStaffTravelerSuccess,
          TenantDashboardActions.updateStaffSuccess,
          TenantDashboardActions.deleteStaffSuccess,
          TenantDashboardActions.toggleStaffActiveSuccess
        ),
        tap(({ message }) => {
          this.toast.success('Staff updated', message || 'Staff changes were saved.');
        })
      ),
    { dispatch: false }
  );

  travelerSuccessToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TenantDashboardActions.createTravelerSuccess,
          TenantDashboardActions.updateTravelerSuccess,
          TenantDashboardActions.deleteTravelerSuccess,
          TenantDashboardActions.addTravelerDocumentSuccess,
          TenantDashboardActions.removeTravelerDocumentSuccess
        ),
        tap(({ message }) => {
          this.toast.success('Travelers updated', message || 'Traveler changes were saved.');
        })
      ),
    { dispatch: false }
  );

  verificationSuccessToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TenantDashboardActions.sendEmailOtpSuccess,
          TenantDashboardActions.verifyEmailOtpSuccess
        ),
        tap(({ message }) => {
          this.toast.success('Verification', message || 'Verification request completed.');
        })
      ),
    { dispatch: false }
  );

  packageFailureToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TenantDashboardActions.loadPackagesFailure,
          TenantDashboardActions.loadPackageDetailFailure,
          TenantDashboardActions.createPackageFailure,
          TenantDashboardActions.updatePackageFailure,
          TenantDashboardActions.updatePackageStatusFailure,
          TenantDashboardActions.deletePackageFailure
        ),
        tap(({ error }) => {
          this.toast.error('Packages', getApiErrorMessage(error, 'Package request failed.'));
        })
      ),
    { dispatch: false }
  );

  employeeFailureToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TenantDashboardActions.loadEmployeesFailure,
          TenantDashboardActions.loadEmployeeDetailFailure,
          TenantDashboardActions.createEmployeeFailure,
          TenantDashboardActions.updateEmployeeFailure,
          TenantDashboardActions.toggleEmployeeFailure,
          TenantDashboardActions.deleteEmployeeFailure,
          TenantDashboardActions.markAttendanceFailure,
          TenantDashboardActions.loadAttendanceFailure,
          TenantDashboardActions.createPayrollFailure,
          TenantDashboardActions.loadPayrollFailure,
          TenantDashboardActions.markPayrollPaidFailure
        ),
        tap(({ error }) => {
          this.toast.error('Employees', getApiErrorMessage(error, 'Employee request failed.'));
        })
      ),
    { dispatch: false }
  );

  staffFailureToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TenantDashboardActions.loadGuidesFailure,
          TenantDashboardActions.loadStaffTravelersFailure,
          TenantDashboardActions.loadStaffDetailFailure,
          TenantDashboardActions.createGuideFailure,
          TenantDashboardActions.createStaffTravelerFailure,
          TenantDashboardActions.updateStaffFailure,
          TenantDashboardActions.deleteStaffFailure,
          TenantDashboardActions.toggleStaffActiveFailure
        ),
        tap(({ error }) => {
          this.toast.error('Staff', getApiErrorMessage(error, 'Staff request failed.'));
        })
      ),
    { dispatch: false }
  );

  travelerFailureToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TenantDashboardActions.loadTravelersFailure,
          TenantDashboardActions.loadTravelerDetailFailure,
          TenantDashboardActions.createTravelerFailure,
          TenantDashboardActions.updateTravelerFailure,
          TenantDashboardActions.deleteTravelerFailure,
          TenantDashboardActions.addTravelerDocumentFailure,
          TenantDashboardActions.removeTravelerDocumentFailure
        ),
        tap(({ error }) => {
          this.toast.error('Travelers', getApiErrorMessage(error, 'Traveler request failed.'));
        })
      ),
    { dispatch: false }
  );

  verificationFailureToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TenantDashboardActions.sendEmailOtpFailure,
          TenantDashboardActions.verifyEmailOtpFailure
        ),
        tap(({ error }) => {
          this.toast.error('Verification', getApiErrorMessage(error, 'Verification request failed.'));
        })
      ),
    { dispatch: false }
  );
}
