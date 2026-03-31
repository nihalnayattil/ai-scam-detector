document.getElementById('scanUrlBtn').addEventListener('click', async () => {
    // Show loading
    document.getElementById('result').classList.add('hidden');
    document.getElementById('loading').classList.remove('hidden');

    // Get current tab URL
    chrome.tabs.query({active: true, currentWindow: true}, async (tabs) => {
        const url = tabs[0].url;
        await sendToBackend('url', url);
    });
});

document.getElementById('scanSelectionBtn').addEventListener('click', async () => {
    document.getElementById('result').classList.add('hidden');
    document.getElementById('loading').classList.remove('hidden');

    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
        chrome.scripting.executeScript({
            target: {tabId: tabs[0].id},
            func: () => window.getSelection().toString()
        }, async (selection) => {
            const text = selection[0].result;
            if(!text) {
                showResult({risk_level: 'Safe', trust_score: 100, explanation: 'No text selected.'});
                return;
            }
            await sendToBackend('text', text);
        });
    });
});

async function sendToBackend(type, input) {
    try {
        const res = await fetch('http://localhost:5000/api/analyze', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ type, input })
        });
        const data = await res.json();
        showResult(data);
    } catch(e) {
        showResult({
            risk_level: 'Error',
            trust_score: 0,
            explanation: 'Failed to connect to DeepShield AI Server. Make sure localhost:5000 is running.'
        });
    }
}

function showResult(data) {
    document.getElementById('loading').classList.add('hidden');
    const resDiv = document.getElementById('result');
    resDiv.classList.remove('hidden');
    
    const badge = document.getElementById('riskBadge');
    badge.textContent = data.risk_level;
    badge.className = 'badge ' + (data.risk_level || 'Suspicious').toLowerCase();
    
    document.getElementById('trustScore').textContent = data.trust_score || '--';
    document.getElementById('explanation').textContent = data.explanation || data.beginner_explanation;
}
