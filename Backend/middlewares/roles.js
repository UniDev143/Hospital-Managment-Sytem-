const authorize = (...allowedRoles) => {
  const normalizedAllowedRoles = allowedRoles
    .flat()
    .map((role) => String(role).trim().toLowerCase())
    .filter(Boolean)

  return (req, res, next) => {
    // User OTP tokens do not carry a role; treat them as patient_user.
    const tokenRole = req.user && req.user.role ? String(req.user.role).toLowerCase() : 'patient_user'

    if (normalizedAllowedRoles.includes(tokenRole)) {
      return next()
    }

    return res.status(403).json({ message: 'Forbidden: insufficient role' })
  }
}

module.exports = {
  authorize,
}
