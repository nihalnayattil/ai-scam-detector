import React, { useState, useEffect } from 'react';
import { fetchHistory, deleteHistoryItem } from '../services/api.js';

const riskColors = {
    SAFE: { color: '#00ff88', bg: 'rgba(0,255,136,0.1)', label: '✅ SAFE' },
    SUSPICIOUS: { color: '#ffd700', bg: 'rgba(255,215,0,0.1)', label: '⚠️ SUSPICIOUS' },
    DANGEROUS: { color: '#ff4444', bg: 'rgba(255,68,68,0.1)', label: '🚨 DANGEROUS' },
};

const typeIcons = {
    url: '🔗',
    text: '💬',
    image: '🖼️',
    news: '📰',
};

const History = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expanded, setExpanded] = useState(null);
    const [deleting, setDeleting] = useState(null);

    const loadHistory = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await fetchHistory();
            setHistory(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadHistory();
    }, []);

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        setDeleting(id);
        try {
            await deleteHistoryItem(id);
            setHistory(prev => prev.filter(item => item._id !== id));
            if (expanded === id) setExpanded(null);
        } catch (err) {
            alert('Failed to delete. Please try again.');
        } finally {
            setDeleting(null);
        }
    };

    const toggleExpand = (id) => {
        setExpanded(prev => prev === id ? null : id);
    };

    const formatDate = (dateStr) => {
        const d = new Date(dateStr);
        return d.toLocaleString('en-IN', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <section className="analyzer-section">
            <div className="section-header">
                <h2>Scan <span className="gradient-text">History</span></h2>
                <p>Your past threat analysis results — click any row to expand details</p>
            </div>

            {/* Toolbar */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
                <button
                    className="analyze-btn"
                    style={{ padding: '8px 20px', fontSize: '0.85rem' }}
                    onClick={loadHistory}
                    disabled={loading}
                >
                    {loading ? '⟳ Refreshing...' : '⟳ Refresh'}
                </button>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="glass-card" style={{ padding: '48px', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '12px' }}>⟳</div>
                    <p style={{ color: 'var(--text-secondary)' }}>Loading history...</p>
                </div>
            )}

            {/* Error State */}
            {!loading && error && (
                <div className="glass-card" style={{ padding: '32px', textAlign: 'center', borderColor: '#ff4444' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '12px' }}>⚠️</div>
                    <p style={{ color: '#ff4444' }}>Error: {error}</p>
                    <button className="analyze-btn" style={{ marginTop: '16px', padding: '8px 20px' }} onClick={loadHistory}>
                        Retry
                    </button>
                </div>
            )}

            {/* Empty State */}
            {!loading && !error && history.length === 0 && (
                <div className="glass-card" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</div>
                    <h3 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>No scans yet</h3>
                    <p>Run your first threat analysis to see results here.</p>
                </div>
            )}

            {/* History List */}
            {!loading && !error && history.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {history.map((item) => {
                        const level = item.result?.risk_level?.toUpperCase() || 'UNKNOWN';
                        const risk = riskColors[level] || { color: '#888', bg: 'rgba(136,136,136,0.1)', label: level };
                        const isExpanded = expanded === item._id;

                        return (
                            <div
                                key={item._id}
                                className="glass-card"
                                onClick={() => toggleExpand(item._id)}
                                style={{
                                    padding: '16px 20px',
                                    cursor: 'pointer',
                                    border: `1px solid ${isExpanded ? risk.color : 'rgba(0,255,136,0.1)'}`,
                                    transition: 'all 0.3s ease',
                                }}
                            >
                                {/* Row Header */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                    {/* Type Icon */}
                                    <span style={{ fontSize: '1.4rem' }}>
                                        {typeIcons[item.inputType] || '📄'}
                                    </span>

                                    {/* Content Preview */}
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{
                                            color: 'var(--text-primary)',
                                            fontWeight: '500',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            maxWidth: '400px'
                                        }}>
                                            {item.content || 'Image Upload'}
                                        </div>
                                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '2px' }}>
                                            {item.inputType?.toUpperCase()} · {formatDate(item.scannedAt)}
                                        </div>
                                    </div>

                                    {/* Trust Score */}
                                    <div style={{ textAlign: 'center', minWidth: '60px' }}>
                                        <div style={{ color: risk.color, fontWeight: '700', fontSize: '1.1rem' }}>
                                            {item.result?.trust_score ?? '—'}%
                                        </div>
                                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem' }}>Trust</div>
                                    </div>

                                    {/* Risk Badge */}
                                    <span style={{
                                        background: risk.bg,
                                        color: risk.color,
                                        border: `1px solid ${risk.color}`,
                                        padding: '4px 12px',
                                        borderRadius: '20px',
                                        fontSize: '0.78rem',
                                        fontWeight: '600',
                                        whiteSpace: 'nowrap'
                                    }}>
                                        {risk.label}
                                    </span>

                                    {/* Expand Arrow */}
                                    <span style={{ color: 'var(--text-secondary)', transition: 'transform 0.3s', transform: isExpanded ? 'rotate(180deg)' : 'none' }}>▼</span>

                                    {/* Delete Button */}
                                    <button
                                        onClick={(e) => handleDelete(item._id, e)}
                                        disabled={deleting === item._id}
                                        style={{
                                            background: 'rgba(255,68,68,0.1)',
                                            color: '#ff4444',
                                            border: '1px solid rgba(255,68,68,0.3)',
                                            borderRadius: '6px',
                                            padding: '4px 10px',
                                            cursor: 'pointer',
                                            fontSize: '0.8rem'
                                        }}
                                    >
                                        {deleting === item._id ? '...' : '🗑️'}
                                    </button>
                                </div>

                                {/* Expanded Details */}
                                {isExpanded && item.result && (
                                    <div style={{
                                        marginTop: '16px',
                                        paddingTop: '16px',
                                        borderTop: `1px solid rgba(255,255,255,0.08)`,
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                                        gap: '12px',
                                        animation: 'fadeIn 0.3s ease'
                                    }}>
                                        <div className="glass-card" style={{ padding: '12px' }}>
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginBottom: '4px' }}>🔍 THREAT TYPE</div>
                                            <div style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{item.result.threat_type || 'N/A'}</div>
                                        </div>
                                        <div className="glass-card" style={{ padding: '12px' }}>
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginBottom: '4px' }}>📊 CONFIDENCE</div>
                                            <div style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{item.result.confidence || 'N/A'}</div>
                                        </div>
                                        <div className="glass-card" style={{ padding: '12px', gridColumn: '1 / -1' }}>
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginBottom: '6px' }}>🧠 AI EXPLANATION</div>
                                            <div style={{ color: 'var(--text-primary)', lineHeight: '1.6', fontSize: '0.9rem' }}>{item.result.explanation || 'No explanation available.'}</div>
                                        </div>
                                        {item.result.key_indicators?.length > 0 && (
                                            <div className="glass-card" style={{ padding: '12px', gridColumn: '1 / -1' }}>
                                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginBottom: '8px' }}>🎯 KEY INDICATORS</div>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                                    {item.result.key_indicators.map((ind, i) => (
                                                        <span key={i} style={{
                                                            background: 'rgba(0,255,136,0.08)',
                                                            color: 'var(--text-primary)',
                                                            border: '1px solid rgba(0,255,136,0.2)',
                                                            borderRadius: '12px',
                                                            padding: '3px 10px',
                                                            fontSize: '0.78rem'
                                                        }}>{ind}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        <div className="glass-card" style={{ padding: '12px', gridColumn: '1 / -1', borderColor: `${risk.color}33` }}>
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginBottom: '4px' }}>💼 RECOMMENDED ACTION</div>
                                            <div style={{ color: risk.color, fontWeight: '600' }}>{item.result.recommended_action || 'N/A'}</div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
};

export default History;
