import mongoose from 'mongoose';

const scanHistorySchema = new mongoose.Schema({
    userId: { type: String, required: false }, // for future auth
    inputType: { type: String, enum: ['url', 'text', 'image', 'news'], required: true },
    content: { type: String, required: false }, // Store url/text/news, omit large images
    result: {
        risk_level: String,
        trust_score: Number,
        threat_type: String,
        explanation: String,
        beginner_explanation: String,
        key_indicators: [String],
        recommended_action: String,
        confidence: String
    },
    scannedAt: { type: Date, default: Date.now }
});

export default mongoose.model('ScanHistory', scanHistorySchema);
