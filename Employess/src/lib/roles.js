export const EMPLOYEE_ALLOWED_ROLES = ['doctor', 'nurse', 'receptionist', 'pharmacist', 'lab_technician']

export const hasAllowedRole = (role, allowedRoles = []) => {
  if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) return true
  return allowedRoles.includes(role)
}