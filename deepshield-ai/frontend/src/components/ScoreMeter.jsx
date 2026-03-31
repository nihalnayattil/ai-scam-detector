import React, { useEffect, useState } from 'react';
import { getRiskColors } from '../utils/formatResult';

const ScoreMeter = ({ score, riskLevel }) => {
    const [currentScore, setCurrentScore] = useState(0);
    const offset = 201 - (score / 100) * 201;
    const [c1, c2] = getRiskColors(riskLevel);

    useEffect(() => {
        let current = 0;
        const increment = score / 50;
        const timer = setInterval(() => {
            current = Math.min(current + increment, score);
            setCurrentScore(Math.round(current));
            if (current >= score) clearInterval(timer);
        }, 24);
        return () => clearInterval(timer);
    }, [score]);

    return (
        <div className="trust-score-container">
            <div className="trust-score-label">Trust Score</div>
            <div className="trust-score-ring">
                <svg viewBox="0 0 80 80" className="score-svg" style={{transform: 'rotate(-90deg)'}}>
                    <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" />
                    <circle 
                        cx="40" cy="40" r="32" fill="none" stroke="url(#scoreGrad)" strokeWidth="6"
                        strokeDasharray="201" strokeDashoffset={offset} strokeLinecap="round" 
                        style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)' }}
                    />
                    <defs>
                        <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor={c1} />
                            <stop offset="100%" stopColor={c2} />
                        </linearGradient>
                    </defs>
                </svg>
                <div className="score-center" style={{position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                    <span className="score-number">{currentScore}</span>
                    <span className="score-label">/ 100</span>
                </div>
            </div>
        </div>
    );
};

export default ScoreMeter;
