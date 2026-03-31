import React from 'react';
import ScoreMeter from './ScoreMeter';

const ResultCard = ({ result, modeName, isBeginnerMode, onReset }) => {
    if (!result) return null;

    const riskLevel = (result.risk_level || 'Suspicious').toLowerCase();
    const riskEmojis = { safe: '✅', suspicious: '⚠️', dangerous: '🚨' };

    const explanation = isBeginnerMode && result.beginner_explanation
        ? result.beginner_explanation
        : result.explanation;

    return (
        <div className="results-panel" style={{marginTop: '24px'}}>
            <div className="result-header glass-card">
                <div className={`result-risk-badge ${riskLevel}`}>
                    <span>{riskEmojis[riskLevel] || '⚠️'}</span>
                    <span>{result.risk_level}</span>
                </div>
                <div className="result-scores">
                    <ScoreMeter score={result.trust_score} riskLevel={riskLevel} />
                    <div className="result-meta-info" style={{marginLeft: '20px'}}>
                        <div className="meta-item">
                            <span className="meta-label">Threat Type</span>
                            <span className="meta-value">{result.threat_type}</span>
                        </div>
                        <div className="meta-item">
                            <span className="meta-label">Confidence</span>
                            <span className="meta-value">{result.confidence}</span>
                        </div>
                        <div className="meta-item">
                            <span className="meta-label">Analysis Mode</span>
                            <span className="meta-value">{modeName}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="result-card glass-card">
                <div className="result-card-title">
                    <span>💡</span>
                    <span>{isBeginnerMode ? 'Simple Explanation' : 'AI Explanation'}</span>
                </div>
                <p className="explanation-text">{explanation}</p>
            </div>

            <div className="result-card glass-card">
                <div className="result-card-title">
                    <span>🎯</span>
                    <span>Key Threat Indicators</span>
                </div>
                <ul className="indicators-list">
                    {(Array.isArray(result.key_indicators) ? result.key_indicators : [result.key_indicators]).map((ind, i) => (
                        <li key={i} style={{
                            borderColor: riskLevel === 'safe' ? 'rgba(0,255,136,0.2)' : riskLevel === 'dangerous' ? 'rgba(255,71,87,0.2)' : '',
                            background: riskLevel === 'safe' ? 'rgba(0,255,136,0.05)' : riskLevel === 'dangerous' ? 'rgba(255,71,87,0.05)' : ''
                        }}>
                            {ind}
                        </li>
                    ))}
                </ul>
            </div>

            <div className="result-card glass-card action-card" style={{ borderLeftColor: riskLevel === 'safe' ? 'var(--green)' : riskLevel === 'dangerous' ? 'var(--red)' : 'var(--yellow)' }}>
                <div className="result-card-title">
                    <span>⚡</span>
                    <span>Recommended Action</span>
                </div>
                <p className="action-text">{result.recommended_action}</p>
            </div>

            <button className="new-scan-btn" onClick={onReset} style={{marginTop:'16px'}}>
                <span>🔄</span> Run Another Scan
            </button>
        </div>
    );
};

export default ResultCard;
