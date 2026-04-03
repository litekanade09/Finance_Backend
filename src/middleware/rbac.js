const { hasPermission } = require('../config/roles');
const { ForbiddenError } = require('../utils/errors');

// Returns a middleware that checks if req.user has the required permission
const authorize = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ForbiddenError('Authentication required'));
    }

    if (!hasPermission(req.user.role, permission)) {
      return next(
        new ForbiddenError(
          `Your role (${req.user.role}) does not have permission: ${permission}`
        )
      );
    }

    next();
  };
};

module.exports = { authorize };
