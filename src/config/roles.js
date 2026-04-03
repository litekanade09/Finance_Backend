// Role-based permissions map
// Each role gets a flat list of allowed permission strings
const PERMISSIONS = {
  VIEWER: [
    'records:read',
    'dashboard:read',
  ],
  ANALYST: [
    'records:read',
    'dashboard:read',
    'dashboard:export',
  ],
  ADMIN: [
    'records:read',
    'records:write',
    'records:delete',
    'users:read',
    'users:write',
    'users:manage',
    'dashboard:read',
    'dashboard:export',
  ],
};

const hasPermission = (role, permission) => {
  const allowed = PERMISSIONS[role] || [];
  return allowed.includes(permission);
};

module.exports = { PERMISSIONS, hasPermission };
