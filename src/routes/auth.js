const router = require('express').Router();
const AuthService = require('../services/AuthService');
const { validate, registerSchema, loginSchema } = require('../middleware/validate');
const { sendSuccess } = require('../utils/response');

// POST /api/auth/register
router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const result = await AuthService.register(req.body);
    sendSuccess(res, result, 201);
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const result = await AuthService.login(req.body);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me  — returns currently authenticated user
router.get('/me', require('../middleware/auth').authenticate, (req, res) => {
  sendSuccess(res, { user: req.user });
});

module.exports = router;
