import { Link } from 'react-router-dom';
import { ShieldAlert, Activity, Clock } from 'lucide-react';

const Header = () => {
    return (
        <header className="header" id="header" style={{ position: 'sticky' }}>
            <div className="header-inner">
                <Link to="/" className="logo">
                    <div className="logo-icon">
                       <ShieldAlert color="#00f5ff" size={40} />
                    </div>
                    <div className="logo-text">
                        <span className="logo-name">DeepShield</span>
                        <span className="logo-tag">AI</span>
                    </div>
                </Link>
                <nav className="nav-links">
                    <Link to="/dashboard" className="nav-link"><Activity size={16} style={{marginRight: '8px'}} /> Analyzer</Link>
                    <Link to="/history" className="nav-link"><Clock size={16} style={{marginRight: '8px'}}/> History</Link>
                </nav>
                <div className="header-badge">
                    <span className="pulse-dot"></span>
                    <span>AI-Powered Protection</span>
                </div>
            </div>
        </header>
    );
};

export default Header;
