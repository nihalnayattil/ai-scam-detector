export const formatScore = (score) => {
    return Math.min(100, Math.max(0, Number(score) || 50));
};

export const getRiskColors = (riskLevel) => {
    const risk = (riskLevel || 'Suspicious').toLowerCase();
    const colors = {
        safe: ['#00ff88', '#00cc66'],
        suspicious: ['#ffd32a', '#ff9500'],
        dangerous: ['#ff4757', '#cc0000']
    };
    return colors[risk] || colors.suspicious;
};
