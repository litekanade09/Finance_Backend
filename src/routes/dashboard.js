const router = require('express').Router();
const DashboardService = require('../services/DashboardService');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { sendSuccess } = require('../utils/response');

router.use(authenticate);
router.use(authorize('dashboard:read'));

// GET /api/dashboard/summary  — totals: income, expenses, net balance
router.get('/summary', async (req, res, next) => {
  try {
    const summary = await DashboardService.getSummary();
    sendSuccess(res, { summary });
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/categories  — per-category breakdown
router.get('/categories', async (req, res, next) => {
  try {
    const breakdown = await DashboardService.getCategoryBreakdown();
    sendSuccess(res, { breakdown });
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/trends?months=6  — monthly income vs expense trends
router.get('/trends', async (req, res, next) => {
  try {
    const months = parseInt(req.query.months) || 6;
    const trends = await DashboardService.getMonthlyTrends(months);
    sendSuccess(res, { trends });
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/recent?limit=10  — recent activity feed
router.get('/recent', async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const activity = await DashboardService.getRecentActivity(limit);
    sendSuccess(res, { activity });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
