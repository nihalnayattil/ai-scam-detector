import { analyzeWithGemini } from '../services/aiService.js';
import ScanHistory from '../models/ScanHistory.js';
import { calculateRisk } from '../utils/riskCalculator.js'; // Future expansion

export const analyzeContent = async (req, res) => {
    try {
        const { type, input, imageBase64, imageMime } = req.body;

        if (!type || (!input && !imageBase64)) {
            return res.status(400).json({ error: 'Missing required fields: type and input/image' });
        }

        // Call Gemini API
        const result = await analyzeWithGemini(type, input, imageBase64, imageMime);

        // Calculate/verify risk (could be rule-based overriding AI)
        const finalResult = calculateRisk(result);

        // Save to Database (if connected)
        try {
            if (process.env.MONGODB_URI) {
                await ScanHistory.create({
                    inputType: type,
                    content: input ? input.substring(0, 500) : 'Image Uploaded',
                    result: finalResult
                });
            }
        } catch (dbErr) {
            console.error('Error saving to history:', dbErr.message);
        }

        res.json(finalResult);

    } catch (error) {
        console.error('Analyze Error:', error.message);
        res.status(500).json({ error: error.message || 'Internal Server Error' });
    }
};
