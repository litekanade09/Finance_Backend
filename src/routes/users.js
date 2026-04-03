const router = require('express').Router();
const UserService = require('../services/UserService');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { validate, updateUserSchema } = require('../middleware/validate');
const { sendSuccess } = require('../utils/response');

// All user routes require authentication + users:read or users:manage
router.use(authenticate);

// GET /api/users
router.get('/', authorize('users:read'), async (req, res, next) => {
  try {
    const users = await UserService.getAllUsers();
    sendSuccess(res, { users });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/:id
router.get('/:id', authorize('users:read'), async (req, res, next) => {
  try {
    const user = await UserService.getUserById(req.params.id);
    sendSuccess(res, { user });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/users/:id  — update role, name, or status
router.patch(
  '/:id',
  authorize('users:manage'),
  validate(updateUserSchema),
  async (req, res, next) => {
    try {
      const user = await UserService.updateUser(req.params.id, req.body);
      sendSuccess(res, { user });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/users/:id  — soft delete (sets status INACTIVE)
router.delete('/:id', authorize('users:manage'), async (req, res, next) => {
  try {
    const user = await UserService.deleteUser(req.params.id);
    sendSuccess(res, { user, message: 'User deactivated' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
