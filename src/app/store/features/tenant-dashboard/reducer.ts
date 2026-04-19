import { createEntityAdapter } from '@ngrx/entity';
import { createFeature, createReducer, on } from '@ngrx/store';
import { getApiErrorMessage } from '../../../core/utils/api-error.utils';
import { TenantDashboardActions } from './actions';
import {
  EmployeeSummary,
  PayrollRecord,
  StaffSummary,
  TenantPackageSummary,
  TravelerSummary
} from './models';
import {
  TenantDashboardState,
  tenantDashboardInitialErrorState,
  tenantDashboardInitialLoadingState,
  tenantDashboardInitialMutationState
} from './state';

function sortByNewest(aDate?: string | null, bDate?: string | null): number {
  return new Date(bDate || 0).getTime() - new Date(aDate || 0).getTime();
}

export const packagesAdapter = createEntityAdapter<TenantPackageSummary>({
  selectId: item => item.id,
  sortComparer: (a, b) => sortByNewest(a.createdOn, b.createdOn)
});

export const employeesAdapter = createEntityAdapter<EmployeeSummary>({
  selectId: item => item.id,
  sortComparer: (a, b) => a.name.localeCompare(b.name)
});

export const payrollsAdapter = createEntityAdapter<PayrollRecord>({
  selectId: item => item.id,
  sortComparer: (a, b) => (b.year - a.year) || (b.month - a.month) || a.employeeName.localeCompare(b.employeeName)
});

export const staffAdapter = createEntityAdapter<StaffSummary>({
  selectId: item => item.userId,
  sortComparer: (a, b) => sortByNewest(a.createdOn, b.createdOn)
});

export const travelersAdapter = createEntityAdapter<TravelerSummary>({
  selectId: item => item.id,
  sortComparer: (a, b) => sortByNewest(a.createdOn, b.createdOn)
});

const initialState: TenantDashboardState = {
  packages: packagesAdapter.getInitialState(),
  packageDetails: {},
  employees: employeesAdapter.getInitialState(),
  employeeDetails: {},
  attendanceByEmployeeId: {},
  payrolls: payrollsAdapter.getInitialState(),
  guides: staffAdapter.getInitialState(),
  staffTravelers: staffAdapter.getInitialState(),
  staffDetails: {},
  travelers: travelersAdapter.getInitialState(),
  travelerDetails: {},
  otpDelivery: null,
  theme: 'sky',
  uiScale: 94,
  loading: tenantDashboardInitialLoadingState,
  mutation: tenantDashboardInitialMutationState,
  errors: tenantDashboardInitialErrorState
};

export const tenantDashboardFeature = createFeature({
  name: 'tenantDashboard',
  reducer: createReducer(
    initialState,

    on(TenantDashboardActions.setTheme, (state, { theme }) => ({
      ...state,
      theme
    })),

    on(TenantDashboardActions.setUiScale, (state, { uiScale }) => ({
      ...state,
      uiScale: Math.max(30, Math.min(106, uiScale))
    })),

    on(TenantDashboardActions.loadPackages, state => ({
      ...state,
      loading: { ...state.loading, packages: true },
      errors: { ...state.errors, packages: null }
    })),
    on(TenantDashboardActions.loadPackagesSuccess, (state, { packages }) => ({
      ...state,
      packages: packagesAdapter.setAll(packages, state.packages),
      loading: { ...state.loading, packages: false },
      errors: { ...state.errors, packages: null }
    })),
    on(TenantDashboardActions.loadPackagesFailure, (state, { error }) => ({
      ...state,
      loading: { ...state.loading, packages: false },
      errors: { ...state.errors, packages: getApiErrorMessage(error, 'Unable to load packages.') }
    })),
    on(TenantDashboardActions.loadPackageDetail, state => ({
      ...state,
      loading: { ...state.loading, packageDetail: true },
      errors: { ...state.errors, packages: null }
    })),
    on(TenantDashboardActions.loadPackageDetailSuccess, (state, { packageDetail }) => ({
      ...state,
      packageDetails: {
        ...state.packageDetails,
        [packageDetail.id]: packageDetail
      },
      loading: { ...state.loading, packageDetail: false }
    })),
    on(TenantDashboardActions.loadPackageDetailFailure, (state, { error }) => ({
      ...state,
      loading: { ...state.loading, packageDetail: false },
      errors: { ...state.errors, packages: getApiErrorMessage(error, 'Unable to load package details.') }
    })),
    on(
      TenantDashboardActions.createPackage,
      TenantDashboardActions.updatePackage,
      TenantDashboardActions.updatePackageStatus,
      TenantDashboardActions.deletePackage,
      state => ({
        ...state,
        mutation: { ...state.mutation, packages: true },
        errors: { ...state.errors, packages: null }
      })
    ),
    on(
      TenantDashboardActions.createPackageSuccess,
      TenantDashboardActions.updatePackageSuccess,
      TenantDashboardActions.updatePackageStatusSuccess,
      TenantDashboardActions.deletePackageSuccess,
      state => ({
        ...state,
        mutation: { ...state.mutation, packages: false }
      })
    ),
    on(
      TenantDashboardActions.createPackageFailure,
      TenantDashboardActions.updatePackageFailure,
      TenantDashboardActions.updatePackageStatusFailure,
      TenantDashboardActions.deletePackageFailure,
      (state, { error }) => ({
        ...state,
        mutation: { ...state.mutation, packages: false },
        errors: { ...state.errors, packages: getApiErrorMessage(error, 'Unable to complete the package request.') }
      })
    ),

    on(TenantDashboardActions.loadEmployees, state => ({
      ...state,
      loading: { ...state.loading, employees: true },
      errors: { ...state.errors, employees: null }
    })),
    on(TenantDashboardActions.loadEmployeesSuccess, (state, { employees }) => ({
      ...state,
      employees: employeesAdapter.setAll(employees, state.employees),
      loading: { ...state.loading, employees: false }
    })),
    on(TenantDashboardActions.loadEmployeesFailure, (state, { error }) => ({
      ...state,
      loading: { ...state.loading, employees: false },
      errors: { ...state.errors, employees: getApiErrorMessage(error, 'Unable to load employees.') }
    })),
    on(TenantDashboardActions.loadEmployeeDetail, state => ({
      ...state,
      loading: { ...state.loading, employeeDetail: true },
      errors: { ...state.errors, employees: null }
    })),
    on(TenantDashboardActions.loadEmployeeDetailSuccess, (state, { employeeDetail }) => ({
      ...state,
      employeeDetails: {
        ...state.employeeDetails,
        [employeeDetail.id]: employeeDetail
      },
      loading: { ...state.loading, employeeDetail: false }
    })),
    on(TenantDashboardActions.loadEmployeeDetailFailure, (state, { error }) => ({
      ...state,
      loading: { ...state.loading, employeeDetail: false },
      errors: { ...state.errors, employees: getApiErrorMessage(error, 'Unable to load employee details.') }
    })),
    on(
      TenantDashboardActions.createEmployee,
      TenantDashboardActions.updateEmployee,
      TenantDashboardActions.toggleEmployee,
      TenantDashboardActions.deleteEmployee,
      TenantDashboardActions.markAttendance,
      TenantDashboardActions.createPayroll,
      TenantDashboardActions.markPayrollPaid,
      state => ({
        ...state,
        mutation: { ...state.mutation, employees: true },
        errors: { ...state.errors, employees: null }
      })
    ),
    on(
      TenantDashboardActions.createEmployeeSuccess,
      TenantDashboardActions.updateEmployeeSuccess,
      TenantDashboardActions.toggleEmployeeSuccess,
      TenantDashboardActions.deleteEmployeeSuccess,
      TenantDashboardActions.markAttendanceSuccess,
      TenantDashboardActions.createPayrollSuccess,
      TenantDashboardActions.markPayrollPaidSuccess,
      state => ({
        ...state,
        mutation: { ...state.mutation, employees: false }
      })
    ),
    on(
      TenantDashboardActions.createEmployeeFailure,
      TenantDashboardActions.updateEmployeeFailure,
      TenantDashboardActions.toggleEmployeeFailure,
      TenantDashboardActions.deleteEmployeeFailure,
      TenantDashboardActions.markAttendanceFailure,
      TenantDashboardActions.createPayrollFailure,
      TenantDashboardActions.markPayrollPaidFailure,
      (state, { error }) => ({
        ...state,
        mutation: { ...state.mutation, employees: false },
        errors: { ...state.errors, employees: getApiErrorMessage(error, 'Unable to complete the employee request.') }
      })
    ),
    on(TenantDashboardActions.loadAttendance, state => ({
      ...state,
      loading: { ...state.loading, attendance: true },
      errors: { ...state.errors, employees: null }
    })),
    on(TenantDashboardActions.loadAttendanceSuccess, (state, { employeeId, attendance }) => ({
      ...state,
      attendanceByEmployeeId: {
        ...state.attendanceByEmployeeId,
        [employeeId]: attendance
      },
      loading: { ...state.loading, attendance: false }
    })),
    on(TenantDashboardActions.loadAttendanceFailure, (state, { error }) => ({
      ...state,
      loading: { ...state.loading, attendance: false },
      errors: { ...state.errors, employees: getApiErrorMessage(error, 'Unable to load attendance.') }
    })),
    on(TenantDashboardActions.loadPayroll, state => ({
      ...state,
      loading: { ...state.loading, payroll: true },
      errors: { ...state.errors, employees: null }
    })),
    on(TenantDashboardActions.loadPayrollSuccess, (state, { payrolls }) => ({
      ...state,
      payrolls: payrollsAdapter.setAll(payrolls, state.payrolls),
      loading: { ...state.loading, payroll: false }
    })),
    on(TenantDashboardActions.loadPayrollFailure, (state, { error }) => ({
      ...state,
      loading: { ...state.loading, payroll: false },
      errors: { ...state.errors, employees: getApiErrorMessage(error, 'Unable to load payroll.') }
    })),

    on(TenantDashboardActions.loadGuides, state => ({
      ...state,
      loading: { ...state.loading, guides: true },
      errors: { ...state.errors, staff: null }
    })),
    on(TenantDashboardActions.loadGuidesSuccess, (state, { guides }) => ({
      ...state,
      guides: staffAdapter.setAll(guides, state.guides),
      loading: { ...state.loading, guides: false }
    })),
    on(TenantDashboardActions.loadGuidesFailure, (state, { error }) => ({
      ...state,
      loading: { ...state.loading, guides: false },
      errors: { ...state.errors, staff: getApiErrorMessage(error, 'Unable to load guides.') }
    })),
    on(TenantDashboardActions.loadStaffTravelers, state => ({
      ...state,
      loading: { ...state.loading, staffTravelers: true },
      errors: { ...state.errors, staff: null }
    })),
    on(TenantDashboardActions.loadStaffTravelersSuccess, (state, { travelers }) => ({
      ...state,
      staffTravelers: staffAdapter.setAll(travelers, state.staffTravelers),
      loading: { ...state.loading, staffTravelers: false }
    })),
    on(TenantDashboardActions.loadStaffTravelersFailure, (state, { error }) => ({
      ...state,
      loading: { ...state.loading, staffTravelers: false },
      errors: { ...state.errors, staff: getApiErrorMessage(error, 'Unable to load traveler accounts.') }
    })),
    on(TenantDashboardActions.loadStaffDetail, state => ({
      ...state,
      loading: { ...state.loading, staffDetail: true },
      errors: { ...state.errors, staff: null }
    })),
    on(TenantDashboardActions.loadStaffDetailSuccess, (state, { staffDetail }) => ({
      ...state,
      staffDetails: {
        ...state.staffDetails,
        [staffDetail.userId]: staffDetail
      },
      loading: { ...state.loading, staffDetail: false }
    })),
    on(TenantDashboardActions.loadStaffDetailFailure, (state, { error }) => ({
      ...state,
      loading: { ...state.loading, staffDetail: false },
      errors: { ...state.errors, staff: getApiErrorMessage(error, 'Unable to load staff details.') }
    })),
    on(
      TenantDashboardActions.createGuide,
      TenantDashboardActions.createStaffTraveler,
      TenantDashboardActions.updateStaff,
      TenantDashboardActions.deleteStaff,
      TenantDashboardActions.toggleStaffActive,
      state => ({
        ...state,
        mutation: { ...state.mutation, staff: true },
        errors: { ...state.errors, staff: null }
      })
    ),
    on(
      TenantDashboardActions.createGuideSuccess,
      TenantDashboardActions.createStaffTravelerSuccess,
      TenantDashboardActions.updateStaffSuccess,
      TenantDashboardActions.deleteStaffSuccess,
      TenantDashboardActions.toggleStaffActiveSuccess,
      state => ({
        ...state,
        mutation: { ...state.mutation, staff: false }
      })
    ),
    on(
      TenantDashboardActions.createGuideFailure,
      TenantDashboardActions.createStaffTravelerFailure,
      TenantDashboardActions.updateStaffFailure,
      TenantDashboardActions.deleteStaffFailure,
      TenantDashboardActions.toggleStaffActiveFailure,
      (state, { error }) => ({
        ...state,
        mutation: { ...state.mutation, staff: false },
        errors: { ...state.errors, staff: getApiErrorMessage(error, 'Unable to complete the staff request.') }
      })
    ),

    on(TenantDashboardActions.loadTravelers, state => ({
      ...state,
      loading: { ...state.loading, travelers: true },
      errors: { ...state.errors, travelers: null }
    })),
    on(TenantDashboardActions.loadTravelersSuccess, (state, { travelers }) => ({
      ...state,
      travelers: travelersAdapter.setAll(travelers, state.travelers),
      loading: { ...state.loading, travelers: false }
    })),
    on(TenantDashboardActions.loadTravelersFailure, (state, { error }) => ({
      ...state,
      loading: { ...state.loading, travelers: false },
      errors: { ...state.errors, travelers: getApiErrorMessage(error, 'Unable to load travelers.') }
    })),
    on(TenantDashboardActions.loadTravelerDetail, state => ({
      ...state,
      loading: { ...state.loading, travelerDetail: true },
      errors: { ...state.errors, travelers: null }
    })),
    on(TenantDashboardActions.loadTravelerDetailSuccess, (state, { travelerDetail }) => ({
      ...state,
      travelerDetails: {
        ...state.travelerDetails,
        [travelerDetail.id]: travelerDetail
      },
      loading: { ...state.loading, travelerDetail: false }
    })),
    on(TenantDashboardActions.loadTravelerDetailFailure, (state, { error }) => ({
      ...state,
      loading: { ...state.loading, travelerDetail: false },
      errors: { ...state.errors, travelers: getApiErrorMessage(error, 'Unable to load traveler details.') }
    })),
    on(
      TenantDashboardActions.createTraveler,
      TenantDashboardActions.updateTraveler,
      TenantDashboardActions.deleteTraveler,
      TenantDashboardActions.addTravelerDocument,
      TenantDashboardActions.removeTravelerDocument,
      state => ({
        ...state,
        mutation: { ...state.mutation, travelers: true },
        errors: { ...state.errors, travelers: null }
      })
    ),
    on(
      TenantDashboardActions.createTravelerSuccess,
      TenantDashboardActions.updateTravelerSuccess,
      TenantDashboardActions.deleteTravelerSuccess,
      TenantDashboardActions.addTravelerDocumentSuccess,
      TenantDashboardActions.removeTravelerDocumentSuccess,
      state => ({
        ...state,
        mutation: { ...state.mutation, travelers: false }
      })
    ),
    on(
      TenantDashboardActions.createTravelerFailure,
      TenantDashboardActions.updateTravelerFailure,
      TenantDashboardActions.deleteTravelerFailure,
      TenantDashboardActions.addTravelerDocumentFailure,
      TenantDashboardActions.removeTravelerDocumentFailure,
      (state, { error }) => ({
        ...state,
        mutation: { ...state.mutation, travelers: false },
        errors: { ...state.errors, travelers: getApiErrorMessage(error, 'Unable to complete the traveler request.') }
      })
    ),

    on(
      TenantDashboardActions.sendEmailOtp,
      TenantDashboardActions.verifyEmailOtp,
      state => ({
        ...state,
        loading: { ...state.loading, verification: true },
        mutation: { ...state.mutation, verification: true },
        errors: { ...state.errors, verification: null }
      })
    ),
    on(TenantDashboardActions.sendEmailOtpSuccess, (state, { otpDelivery }) => ({
      ...state,
      otpDelivery,
      loading: { ...state.loading, verification: false },
      mutation: { ...state.mutation, verification: false }
    })),
    on(TenantDashboardActions.verifyEmailOtpSuccess, state => ({
      ...state,
      otpDelivery: null,
      loading: { ...state.loading, verification: false },
      mutation: { ...state.mutation, verification: false }
    })),
    on(
      TenantDashboardActions.sendEmailOtpFailure,
      TenantDashboardActions.verifyEmailOtpFailure,
      (state, { error }) => ({
        ...state,
        loading: { ...state.loading, verification: false },
        mutation: { ...state.mutation, verification: false },
        errors: { ...state.errors, verification: getApiErrorMessage(error, 'Unable to complete the verification flow.') }
      })
    )
  )
});
