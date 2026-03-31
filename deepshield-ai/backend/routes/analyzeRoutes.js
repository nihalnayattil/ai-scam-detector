import express from 'express';
import { analyzeContent } from '../controllers/analyzeController.js';
import ScanHistory from '../models/ScanHistory.js';

const router = express.Router();

// POST /api/analyze
router.post('/', analyzeContent);

// GET /api/analyze/history
router.get('/history', async (req, res) => {
    try {
        const history = await ScanHistory.find()
            .sort({ scannedAt: -1 })
            .limit(50);
        res.json(history);
    } catch (error) {
        console.error('History fetch error:', error.message);
        res.status(500).json({ error: 'Failed to fetch history' });
    }
});

// DELETE /api/analyze/history/:id
router.delete('/history/:id', async (req, res) => {
    try {
        await ScanHistory.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete record' });
    }
});

export default router;
