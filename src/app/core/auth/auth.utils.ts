export function getRoleNames(user: any): string[] {
  if (!user) {
    return [];
  }

  const rawRoles = [
    ...(Array.isArray(user.roles) ? user.roles : []),
    ...(Array.isArray(user.roleNames) ? user.roleNames : []),
    user.role,
    user.roleName,
    user.userType,
    user.accountType,
    user.userCategory,
    user.userRole,
    user.type,
    user.designation
  ].filter(Boolean);

  return rawRoles
    .map((role: any) => {
      if (typeof role === 'string') {
        return role;
      }

      return role?.name || role?.roleName || role?.type || role?.code || '';
    })
    .filter(Boolean)
    .map((role: string) => role.toLowerCase().replace(/[_\s-]+/g, ' ').trim());
}

export function hasPlatformRole(user: any): boolean {
  const roles = getRoleNames(user);

  return roles.some(role =>
    role.includes('platform') ||
    role.includes('super admin') ||
    role.includes('superadmin') ||
    role.includes('system admin') ||
    role.includes('support')
  );
}

export function hasTenantContext(user: any): boolean {
  if (!user) {
    return false;
  }

  const roles = getRoleNames(user);
  const tenantSignals = [
    user.tenantId,
    user.tenantCode,
    user.tenantName,
    user.tenant,
    user.organizationId,
    user.organizationName,
    user.companyId,
    user.companyName
  ].filter(Boolean);

  return roles.some(role => role.includes('tenant')) || tenantSignals.length > 0;
}

export function isTenantUser(user: any): boolean {
  if (!user) {
    return false;
  }

  return !hasPlatformRole(user) && hasTenantContext(user);
}

export function getDefaultRoute(user: any): string {
  return isTenantUser(user) ? '/tenant-dashboard' : '/dashboard';
}
