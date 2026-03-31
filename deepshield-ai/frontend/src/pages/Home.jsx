import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <>
            <section className="hero" id="home">
                <div className="hero-content">
                    <div className="hero-eyebrow">
                        <span className="eyebrow-icon">🛡️</span>
                        <span>Next-Gen Threat Intelligence</span>
                    </div>
                    <h1 className="hero-title">
                        Detect <span className="gradient-text">Cyber Threats</span><br/>
                        Before They Strike
                    </h1>
                    <p className="hero-subtitle">
                        DeepShield AI analyzes URLs, messages, images, and news content in real-time —
                        exposing scams, phishing attacks, deepfakes, and misinformation with AI-powered precision.
                    </p>
                    <div className="hero-stats">
                        <div className="stat">
                            <span className="stat-num">99.2%</span>
                            <span className="stat-label">Detection Rate</span>
                        </div>
                        <div className="stat-divider"></div>
                        <div className="stat">
                            <span className="stat-num">4 Types</span>
                            <span className="stat-label">Threat Coverage</span>
                        </div>
                        <div className="stat-divider"></div>
                        <div className="stat">
                            <span className="stat-num">&lt;2s</span>
                            <span className="stat-label">Analysis Speed</span>
                        </div>
                    </div>
                    <Link to="/dashboard" className="cta-btn">
                        <span>Start Scanning Now</span>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                    </Link>
                </div>
                <div className="hero-visual">
                    <div className="hero-shield-ring ring-1"></div>
                    <div className="hero-shield-ring ring-2"></div>
                    <div className="hero-shield-ring ring-3"></div>
                    <div className="hero-shield-core">
                         {/* Shield UI from HTML */}
                    </div>
                </div>
            </section>
        </>
    );
};

export default Home;
