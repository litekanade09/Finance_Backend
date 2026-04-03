const router = require('express').Router();
const RecordService = require('../services/RecordService');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const {
  validate,
  createRecordSchema,
  updateRecordSchema,
  recordQuerySchema,
} = require('../middleware/validate');
const { sendSuccess } = require('../utils/response');

router.use(authenticate);

// GET /api/records  — all roles can read, supports filtering + pagination
router.get(
  '/',
  authorize('records:read'),
  validate(recordQuerySchema, 'query'),
  async (req, res, next) => {
    try {
      const result = await RecordService.getRecords(req.query);
      sendSuccess(res, result.records, 200, result.pagination);
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/records/:id
router.get('/:id', authorize('records:read'), async (req, res, next) => {
  try {
    const record = await RecordService.getRecordById(req.params.id);
    sendSuccess(res, { record });
  } catch (err) {
    next(err);
  }
});

// POST /api/records  — ADMIN only
router.post(
  '/',
  authorize('records:write'),
  validate(createRecordSchema),
  async (req, res, next) => {
    try {
      const record = await RecordService.createRecord(req.body, req.user.id);
      sendSuccess(res, { record }, 201);
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/records/:id  — ADMIN only
router.patch(
  '/:id',
  authorize('records:write'),
  validate(updateRecordSchema),
  async (req, res, next) => {
    try {
      const record = await RecordService.updateRecord(req.params.id, req.body);
      sendSuccess(res, { record });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/records/:id  — ADMIN only, soft delete
router.delete('/:id', authorize('records:delete'), async (req, res, next) => {
  try {
    await RecordService.deleteRecord(req.params.id);
    sendSuccess(res, { message: 'Record deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
