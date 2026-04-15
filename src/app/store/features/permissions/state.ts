import { EntityState } from '@ngrx/entity';

export interface Permission {
  id: string;
  code: string;
  description: string;
  controllerName: string;
  actionName: string;
  httpMethod: string;
  isActive: boolean;
  assignedRolesCount?: number;
}

export interface CreatePermissionPayload {
  code: string;
  description: string;
  controllerName: string;
  actionName: string;
  httpMethod: string;
}

export interface UpdatePermissionPayload {
  description: string;
  controllerName: string;
  actionName: string;
  httpMethod: string;
}

export interface PermissionsState extends EntityState<Permission> {
  loading: boolean;
  mutationLoading: boolean;
  error: string | null;
}
