export const ADMIN_ALLOWED_ROLES = ['admin']

export const hasAllowedRole = (role, allowedRoles = []) => {
  if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) return true
  return allowedRoles.includes(role)
}