import React from 'react';

const Loader = ({ currentStep }) => {
    const steps = [
        'Initializing threat scanner...',
        'Analyzing content patterns...',
        'Running AI threat models...',
        'Generating risk assessment...'
    ];

    return (
        <div className="loading-panel">
            <div className="scanner-animation">
                <div className="scan-ring s1"></div>
                <div className="scan-ring s2"></div>
                <div className="scan-ring s3"></div>
                <div className="scan-center">
                    <svg width="32" height="32" viewBox="0 0 48 48" fill="none">
                        <path d="M24 4L6 12V24C6 34.5 14 43.3 24 46C34 43.3 42 34.5 42 24V12L24 4Z" fill="#0a1628" stroke="#00f5ff" strokeWidth="2"/>
                        <circle cx="24" cy="23" r="6" fill="none" stroke="#00f5ff" strokeWidth="1.5"/>
                        <circle cx="24" cy="23" r="2.5" fill="#00f5ff"/>
                    </svg>
                </div>
            </div>
            <div className="loading-steps">
                {steps.map((text, idx) => (
                    <div key={idx} className={`loading-step ${currentStep >= idx ? 'active' : ''}`}>
                         {currentStep === idx ? '⚡' : currentStep > idx ? '✅' : '⏳'} {text}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Loader;
