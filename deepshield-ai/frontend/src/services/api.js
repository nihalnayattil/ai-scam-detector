const API_URL = 'http://localhost:5000/api/analyze';

export const analyzeThreat = async (type, input, imageBase64 = null, imageMime = null) => {
    try {
        const payload = { type, input };
        if (imageBase64) {
            payload.imageBase64 = imageBase64;
            payload.imageMime = imageMime;
        }

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        // Safely parse response regardless of status code
        const text = await response.text();
        if (!text || text.trim() === '') {
            throw new Error('Backend returned an empty response. Is the server running?');
        }

        let data;
        try {
            data = JSON.parse(text);
        } catch {
            throw new Error('Backend returned invalid JSON. Please restart the backend server.');
        }

        if (!response.ok) {
            throw new Error(data?.error || `Server error: ${response.status}`);
        }

        return data;
    } catch (error) {
        console.error('API Error:', error.message);
        throw error;
    }
};

