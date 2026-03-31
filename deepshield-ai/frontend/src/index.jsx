import React, { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

const initMatrixRain = () => {
    const container = document.getElementById('matrixBg');
    if(!container) return;
    const chars = '01アイウエオクサタナハ<>{}[]()/*&^%$!@#';
    const cols = Math.floor(window.innerWidth / 24);
  
    for (let i = 0; i < Math.min(cols, 40); i++) {
      const col = document.createElement('div');
      col.className = 'matrix-col';
      col.style.left = (i * (100 / Math.min(cols, 40))) + '%';
      col.style.animationDuration = (8 + Math.random() * 12) + 's';
      col.style.animationDelay = (-Math.random() * 15) + 's';
      col.style.fontSize = (10 + Math.random() * 4) + 'px';
      col.style.opacity = 0.3 + Math.random() * 0.4;
  
      let text = '';
      const len = 15 + Math.floor(Math.random() * 15);
      for (let j = 0; j < len; j++) {
        text += chars[Math.floor(Math.random() * chars.length)] + '\\n';
      }
      col.textContent = text;
      container.appendChild(col);
    }
  };

setTimeout(initMatrixRain, 100);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
