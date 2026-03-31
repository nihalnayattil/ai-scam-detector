import React, { useState } from 'react';
import InputBox from '../components/InputBox';
import ResultCard from '../components/ResultCard';
import Loader from '../components/Loader';
import { analyzeThreat } from '../services/api';

const MODE_CONFIG = {
    url: { icon: '🔗', name: 'URL Scanner', inputLabel: 'Enter URL', placeholder: 'https://...', hint: 'Paste suspicious URL', showImageUpload: false, examples: ['http://paypa1.com/verify'] },
    text: { icon: '💬', name: 'Message Scan', inputLabel: 'Paste message', placeholder: 'Dear user, blocked...', hint: 'Works with WhatsApp, SMS', showImageUpload: false, examples: ['You won ₹50 Lakh!'] },
    image: { icon: '🖼️', name: 'Image Analysis', inputLabel: 'Describe image', placeholder: 'A blurry photo...', hint: 'Describe or upload', showImageUpload: true, examples: ['Face with unnaturally smooth skin'] },
    news: { icon: '📰', name: 'News Checker', inputLabel: 'Paste news', placeholder: 'BREAKING...', hint: 'Paste headline or article', showImageUpload: false, examples: ['Scientists CONFIRM 5G towers cause cancer'] }
};

const Dashboard = () => {
    const [mode, setMode] = useState('url');
    const [input, setInput] = useState('');
    const [image, setImage] = useState({ base64: null, mime: null });
    const [beginnerMode, setBeginnerMode] = useState(false);
    
    const [loading, setLoading] = useState(false);
    const [loadingStep, setLoadingStep] = useState(0);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    const config = MODE_CONFIG[mode];

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if(!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            setImage({ base64: ev.target.result.split(',')[1], mime: file.type });
        };
        reader.readAsDataURL(file);
    };

    const runAnalysis = async () => {
        if(!input && !image.base64) return setError('Please enter content or upload image');
        setError('');
        setLoading(true);
        setResult(null);

        // Simulate step progress
        const interval = setInterval(() => {
            setLoadingStep(s => (s < 3 ? s + 1 : s));
        }, 700);

        try {
            const res = await analyzeThreat(mode, input, image.base64, image.mime);
            setResult(res);
        } catch(e) {
            setError(e.message);
        } finally {
            clearInterval(interval);
            setLoading(false);
            setLoadingStep(0);
        }
    };

    return (
        <section className="analyzer-section">
            <div className="section-header">
                <h2>Threat <span className="gradient-text">Intelligence Engine</span></h2>
            </div>
            
            <div className="mode-tabs">
                {Object.keys(MODE_CONFIG).map(k => (
                    <button key={k} className={`mode-tab ${mode === k ? 'active' : ''}`} onClick={() => { setMode(k); setInput(''); setImage({base64:null, mime:null}); setResult(null); }}>
                        <span className="tab-icon">{MODE_CONFIG[k].icon}</span>
                        <span className="tab-text">{MODE_CONFIG[k].name}</span>
                    </button>
                ))}
            </div>

            <div className="analyzer-card glass-card">
                <div className="card-header-bar">
                    <div className="mode-indicator"><span>{config.icon}</span> <span>{config.name}</span></div>
                    <label className="toggle-label">
                        <span>Beginner Mode</span>
                        <div className="toggle-switch">
                            <input type="checkbox" checked={beginnerMode} onChange={e => setBeginnerMode(e.target.checked)}/>
                            <span className="toggle-slider"></span>
                        </div>
                    </label>
                </div>

                {!loading && !result && (
                    <InputBox config={config} mode={mode} value={input} onChange={setInput} onFileSelect={handleFileSelect} onAnalyze={runAnalysis} onExampleClick={setInput} />
                )}

                {loading && <Loader currentStep={loadingStep} />}
            </div>

            {error && <div className="toast" style={{background: 'var(--red)', color:'white'}}>⚠️ {error}</div>}

            <ResultCard result={result} modeName={config.name} isBeginnerMode={beginnerMode} onReset={() => {setResult(null); setInput(''); setImage({base64:null,mime:null});}} />
        </section>
    );
};

export default Dashboard;
