export interface AuthState {
  user: any | null;
  loading: boolean;
  initialized: boolean;
  error: string | null;
}

export const initialAuthState: AuthState = {
  user: null,
  loading: false,
  initialized: false,
  error: null
};
