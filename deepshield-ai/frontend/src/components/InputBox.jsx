import React, { useRef, useState } from 'react';

const InputBox = ({ config, mode, value, onChange, onFileSelect, onAnalyze, onExampleClick }) => {
    const fileRef = useRef(null);

    return (
        <div className="input-area">
            <div className={`input-wrapper ${config.showImageUpload ? 'hidden' : ''}`}>
                <div className="input-label">{config.inputLabel}</div>
                <textarea
                    className="main-input"
                    placeholder={config.placeholder}
                    rows="4"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                />
                <div className="input-meta">
                    <span className="char-counter">{value.length} characters</span>
                    <span className="input-hint">{config.hint}</span>
                </div>
            </div>

            {config.showImageUpload && (
                <div className="image-upload-area">
                    <div className="upload-zone" onClick={() => fileRef.current.click()}>
                         <div className="upload-icon">📸</div>
                         <div className="upload-text">Drop image here or click to upload</div>
                         <div className="upload-sub">Supports JPG, PNG, WebP</div>
                         <input type="file" ref={fileRef} accept="image/*" style={{display:'none'}} onChange={onFileSelect} />
                    </div>
                    <div className="upload-divider"><span>OR describe the image</span></div>
                    <textarea
                        className="main-input"
                        placeholder="Describe the image..."
                        rows="3"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                    />
                </div>
            )}

            <div className="examples-row">
                <span className="examples-label">Try example:</span>
                <div className="example-chips">
                    {config.examples.map((ex, i) => (
                        <button key={i} className="example-chip" onClick={() => onExampleClick(ex)}>
                            {ex.substring(0, 38) + (ex.length > 38 ? '…' : '')}
                        </button>
                    ))}
                </div>
            </div>

            <button className="analyze-btn" onClick={onAnalyze}>
                <div className="btn-inner">
                    <span className="btn-icon">🛡️</span>
                    <span className="btn-text">Analyze Threat</span>
                </div>
                <div className="btn-glow"></div>
            </button>
        </div>
    );
};

export default InputBox;
