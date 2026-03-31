import { SYSTEM_PROMPT, getPromptByType } from './promptService.js';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models/';
const GEMINI_MODEL = 'gemini-2.5-flash';

// Safe fallback object when AI fails for any reason
const safeFallback = (reason = 'AI analysis unavailable.') => ({
    risk_level: "Suspicious",
    trust_score: 50,
    threat_type: "Safe",
    explanation: `Analysis could not be completed: ${reason}. Please manually verify this content.`,
    beginner_explanation: "The AI had trouble scanning this. Be cautious and double-check manually.",
    key_indicators: ["AI scan incomplete", "Manual review recommended"],
    recommended_action: "Proceed with caution. Do not enter sensitive data.",
    confidence: "Low"
});

export const analyzeWithGemini = async (type, input, imageBase64, imageMime) => {
    try {
        const apiKey = (process.env.GEMINI_API_KEY || '').trim();
        if (!apiKey) return safeFallback('GEMINI_API_KEY is not set.');

        const url = `${GEMINI_API_BASE}${GEMINI_MODEL}:generateContent?key=${apiKey}`;

        let parts = [{
            text: `${SYSTEM_PROMPT}\n\n${getPromptByType(type, input)}\n\nReturn ONLY a valid JSON object.`
        }];

        if (type === 'image' && imageBase64) {
            parts = [
                { text: `${SYSTEM_PROMPT}\n\nAnalyze this image for deepfake or manipulation. Return ONLY a valid JSON object.` },
                { inlineData: { mimeType: imageMime, data: imageBase64 } }
            ];
        }

        const body = {
            contents: [{ role: "user", parts }],
            generationConfig: { maxOutputTokens: 2000, temperature: 0.2 }
        };

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            return safeFallback(errData?.error?.message || `HTTP ${response.status}`);
        }

        const data = await response.json();
        const candidate = data?.candidates?.[0];

        // Handle Google safety filter blocks
        if (!candidate || candidate?.finishReason === 'SAFETY' || candidate?.finishReason === 'RECITATION') {
            return safeFallback('Google safety filter blocked this content');
        }

        const rawText = candidate?.content?.parts?.[0]?.text || '';
        if (!rawText) return safeFallback('Empty response from AI');

        // Extract JSON block safely - find first { and last }
        const start = rawText.indexOf('{');
        const end = rawText.lastIndexOf('}');
        if (start === -1 || end === -1 || end <= start) {
            return safeFallback('AI returned non-JSON text');
        }

        const jsonStr = rawText.slice(start, end + 1);

        try {
            const parsed = JSON.parse(jsonStr);
            return {
                risk_level: parsed.risk_level || 'Suspicious',
                trust_score: typeof parsed.trust_score === 'number' ? parsed.trust_score : 50,
                threat_type: parsed.threat_type || 'Safe',
                explanation: parsed.explanation || 'No explanation provided.',
                beginner_explanation: parsed.beginner_explanation || parsed.explanation || 'Could not determine risk.',
                key_indicators: Array.isArray(parsed.key_indicators) ? parsed.key_indicators : ['Analysis incomplete'],
                recommended_action: parsed.recommended_action || 'Proceed with caution.',
                confidence: parsed.confidence || 'Low'
            };
        } catch {
            return safeFallback('AI returned malformed JSON');
        }

    } catch (err) {
        console.error('Gemini service error:', err.message);
        return safeFallback(err.message);
    }
};
