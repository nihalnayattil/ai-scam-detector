export const SYSTEM_PROMPT = `You are DeepShield AI, an advanced cybersecurity assistant.
Analyze the given content and return ONLY a valid JSON object with this exact structure:
{
  "risk_level": "Safe",
  "trust_score": 95,
  "threat_type": "Phishing",
  "explanation": "Example clear explanation.",
  "beginner_explanation": "Simple explanation.",
  "key_indicators": ["indicator1", "indicator2"],
  "recommended_action": "Do this.",
  "confidence": "High"
}
Ensure trust_score is a number, and all lists are arrays of strings. Return ONLY the JSON.`;

export const getPromptByType = (type, input) => {
    switch(type) {
        case 'url':
            return `Analyze the following URL for potential phishing or malicious intent.\n\nURL: ${input}\n\nCheck for:\n- Fake or misspelled domains (typosquatting, homograph attacks)\n- Suspicious keywords (login, verify, urgent, confirm, reset, secure)\n- URL obfuscation, shortening, or suspicious redirects\n- Common phishing patterns\n- HTTPS vs HTTP usage\n\nSet trust_score: 80-100 for safe URLs, 40-79 for suspicious, 0-39 for dangerous/phishing.`;
        case 'text':
            return `Analyze this message for scam or fraud patterns:\n\n"${input}"\n\nCheck for:\n- Urgency tactics ("act now", "limited time")\n- Fear-based manipulation\n- Requests for sensitive info (OTP, password)\n- Suspicious links or offers\n- Emotional manipulation\n\nSet trust_score: 70-100 for safe, 30-69 for suspicious, 0-29 for scam.`;
        case 'image':
            return `Analyze this image description for signs of deepfake or manipulation:\n\n${input}\n\nCheck for:\n- Facial inconsistencies\n- Lighting mismatch\n- Blurry or distorted areas\n- Unrealistic skin texture\n- Background errors\n\nSet trust_score: 60-100 for likely authentic, 30-59 for suspicious, 0-29 for likely deepfake.`;
        case 'news':
            return `Analyze this content for fake news or misinformation:\n\n"${input}"\n\nCheck for:\n- Emotional manipulation\n- Lack of credible sources\n- Exaggerated claims\n- Bias or misleading tone\n\nSet trust_score: 70-100 for credible, 30-69 for questionable, 0-29 for fake news.`;
        default:
            return `Analyze this content for cyber threats: ${input}`;
    }
};
