import React from 'react';

const History = () => {
    return (
        <section className="analyzer-section">
            <div className="section-header">
                <h2>Scan <span className="gradient-text">History</span></h2>
                <p>View your past threat analysis results</p>
            </div>
            <div className="glass-card" style={{padding: '32px', textAlign: 'center', color: 'var(--text-secondary)'}}>
                History functionality connects directly to the Node.js backend.
                <br/><br/>
                <em>Coming soon...</em>
            </div>
        </section>
    );
};

export default History;
