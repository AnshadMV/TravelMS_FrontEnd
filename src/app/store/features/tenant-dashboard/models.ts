export type TenantTheme = 'sky' | 'sage' | 'sunset';
export type TenantUiScale = number;

export interface TenantSubscriptionInfo {
  planName: string;
  startDate: string;
  planEndOn: string;
  statusId: number;
}

export interface TenantVerificationInfo {
  isVerified: boolean;
  verificationLevel: string;
  verifiedOn: string | null;
}

export interface TenantRoleInfo {
  roleName: string;
  permissions: string[];
}

export interface TenantProfile {
  userId: string;
  tenantId: string;
  tenantName: string;
  code: string;
  lastLoginedAt: string | null;
  tenantStatus: string;
  tenantSubscription: TenantSubscriptionInfo | null;
  roles: TenantRoleInfo[];
  tenantVerification: TenantVerificationInfo | null;
}

export interface TenantPackageSummary {
  id: string;
  name: string;
  basePrice: number;
  durationDays: number;
  status: string;
  version: number;
  createdOn: string;
}

export interface TenantPackageDetail extends TenantPackageSummary {
  description: string;
  places: string[];
  inclusions: string[];
  exclusions: string[];
}

export interface CreatePackagePayload {
  name: string;
  description: string;
  basePrice: number;
  durationDays: number;
  statusId: number;
  places: string[];
  inclusions: string[];
  exclusions: string[];
}

export interface UpdatePackagePayload {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  durationDays: number;
}

export interface EmployeeSummary {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  isActive: boolean;
}

export interface EmployeeDetail extends EmployeeSummary {
  salary: number;
  createdOn: string;
}

export interface CreateEmployeePayload {
  name: string;
  roleId: number;
  phone: string;
  email: string;
  salary: number;
}

export interface UpdateEmployeePayload {
  id: string;
  name: string;
  phone: string;
  email: string;
  salary: number;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  status: string;
}

export interface MarkAttendancePayload {
  employeeId: string;
  date: string;
  statusId: number;
}

export interface PayrollRecord {
  id: string;
  employeeName: string;
  month: number;
  year: number;
  baseSalary: number;
  deductions: number;
  netSalary: number;
  paidOn: string | null;
}

export interface CreatePayrollPayload {
  employeeId: string;
  month: number;
  year: number;
  baseSalary: number;
  deductions: number;
}

export interface StaffSummary {
  userId: string;
  email: string;
  phone: string;
  roleName: string;
  isActive: boolean;
  isBlocked: boolean;
  createdOn: string;
}

export interface StaffDetail extends StaffSummary {
  lastLoginAt: string | null;
  modifiedOn: string | null;
}

export interface CreateStaffPayload {
  email: string;
  phone: string;
  password: string;
}

export interface UpdateStaffPayload {
  userId: string;
  phone: string;
}

export interface TravelerSummary {
  id: string;
  name: string;
  phone: string;
  email: string;
  createdOn: string;
}

export interface TravelerDocument {
  id: string;
  documentType: string;
  fileUrl: string;
}

export interface TravelerDetail extends TravelerSummary {
  passportNumber: string;
  dateOfBirth: string;
  documents: TravelerDocument[];
}

export interface CreateTravelerPayload {
  name: string;
  phone: string;
  email: string;
  passportNumber: string;
  dateOfBirth: string;
}

export interface UpdateTravelerPayload {
  id: string;
  name: string;
  phone: string;
  email: string;
  passportNumber: string;
}

export interface AddTravelerDocumentPayload {
  travelerId: string;
  documentTypeId: number;
  fileUrl: string;
}

export interface EmailOtpDelivery {
  email: string;
  expiresOn: string;
}
