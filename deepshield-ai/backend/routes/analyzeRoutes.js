import express from 'express';
import { analyzeContent } from '../controllers/analyzeController.js';

const router = express.Router();

// POST /api/analyze
router.post('/', analyzeContent);

export default router;
