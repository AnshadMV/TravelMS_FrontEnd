export interface TenantDashboardState {
  profile: any | null;
  guides: any[];
  travelers: any[];
  activeStaffTab: 'guides' | 'travelers';
  selectedStaff: any | null;
  otpMeta: { email: string; expiresOn: string } | null;
  loading: boolean;
  staffLoading: boolean;
  staffDetailLoading: boolean;
  sendingOtp: boolean;
  verifyingOtp: boolean;
  creatingGuide: boolean;
  creatingTraveler: boolean;
  updatingStaff: boolean;
  error: string | null;
}

export const initialTenantDashboardState: TenantDashboardState = {
  profile: null,
  guides: [],
  travelers: [],
  activeStaffTab: 'guides',
  selectedStaff: null,
  otpMeta: null,
  loading: false,
  staffLoading: false,
  staffDetailLoading: false,
  sendingOtp: false,
  verifyingOtp: false,
  creatingGuide: false,
  creatingTraveler: false,
  updatingStaff: false,
  error: null
};
