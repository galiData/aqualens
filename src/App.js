import React, { useState, useRef } from 'react';
import { Camera, Upload, Droplets, Zap, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { analyzePoolTestStrip } from './services/bedrockService';
import './App.css';

const AquaLens = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(file);
      setResults(null);
    }
  };

  const analyzeImage = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    
    try {
      // Call AWS Bedrock with Claude to analyze the image
      const analysisResult = await analyzePoolTestStrip(selectedImage);
      
      if (analysisResult.success) {
        // Transform the analysis result to match our component's expected format
        const transformedResults = {
          phLevel: analysisResult.analysis.phLevel,
          chlorineLevel: analysisResult.analysis.chlorineLevel,
          status: analysisResult.analysis.status,
          recommendations: analysisResult.analysis.recommendations,
          confidence: analysisResult.analysis.confidence,
          notes: analysisResult.analysis.notes
        };
        
        setResults(transformedResults);
      } else {
        // Handle analysis errors
        setResults({
          error: true,
          message: analysisResult.error,
          suggestions: analysisResult.suggestions
        });
      }
    } catch (error) {
      console.error('Analysis failed:', error);
      setResults({
        error: true,
        message: 'Failed to analyze test strip image',
        suggestions: [
          'Check your internet connection',
          'Try uploading a different image',
          'Ensure the image shows a clear test strip'
        ]
      });
    }
    
    setIsAnalyzing(false);
  };


  const getStatusIcon = (status) => {
    const iconStyle = {width: '1.5rem', height: '1.5rem'};
    switch (status) {
      case 'balanced': return <CheckCircle className="status-icon balanced" style={iconStyle} />;
      case 'warning': return <AlertTriangle className="status-icon warning" style={iconStyle} />;
      case 'critical': return <AlertTriangle className="status-icon critical" style={iconStyle} />;
      default: return <Droplets className="status-icon default" style={iconStyle} />;
    }
  };

  return (
    <div className="aqua-container">
      {/* Animated background elements */}
      <div className="aqua-bg-element"></div>
      <div className="aqua-bg-element"></div>
      <div className="aqua-bg-element"></div>

      <div className="aqua-content">
        {/* Header */}
        <div className="aqua-header">
          <div className="aqua-logo-container">
            <div className="aqua-logo">
              <Droplets style={{width: '3rem', height: '3rem', color: '#0f172a'}} />
            </div>
          </div>
          <h1 className="aqua-title">
            AquaLens
          </h1>
          <p className="aqua-subtitle">
            Advanced AI-powered pool chemistry analysis. Simply capture or upload an image of your test strips for instant, accurate results.
          </p>
        </div>

        <div className="aqua-main">
          {/* Upload Section */}
          <div className="aqua-card">
            <h2 className="aqua-card-title">
              <Camera style={{width: '1.5rem', height: '1.5rem'}} />
              Capture Test Strip
            </h2>
            
            {!imagePreview ? (
              <div className="aqua-upload-zone">
                <div>
                  <div className="aqua-upload-icon">
                    <Upload style={{width: '3rem', height: '3rem', color: '#22d3ee'}} />
                  </div>
                  <div>
                    <p className="aqua-upload-text">
                      Upload or take a photo of your pool test strip
                    </p>
                    <div style={{fontSize: '0.875rem', color: '#94a3b8', marginBottom: '1rem', textAlign: 'left'}}>
                      <strong>For best results:</strong>
                      <ul style={{margin: '0.5rem 0', paddingLeft: '1.5rem'}}>
                        <li>Include the color reference chart in the photo</li>
                        <li>Take photo within 15 seconds of dipping strip</li>
                        <li>Use bright, even lighting (avoid shadows)</li>
                        <li>Hold camera steady and focus clearly</li>
                        <li>Ensure test strip is dry and not bleeding colors</li>
                      </ul>
                    </div>
                    <div className="aqua-buttons">
                      <button
                        onClick={() => cameraInputRef.current?.click()}
                        className="aqua-button"
                      >
                        <Camera />
                        Take Photo
                      </button>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="aqua-button aqua-button-secondary"
                      >
                        <Upload />
                        Upload Image
                      </button>
                    </div>
                  </div>
                </div>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            ) : (
              <div>
                <div className="aqua-image-preview">
                  <img
                    src={imagePreview}
                    alt="Test strip preview"
                  />
                  <div className="aqua-image-overlay"></div>
                </div>
                
                <div className="aqua-controls">
                  <button
                    onClick={analyzeImage}
                    disabled={isAnalyzing}
                    className="aqua-button"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 style={{animation: 'spin 1s linear infinite'}} />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Zap />
                        Analyze with AI
                      </>
                    )}
                  </button>
                  
                  <button
                    onClick={() => {
                      setImagePreview(null);
                      setSelectedImage(null);
                      setResults(null);
                    }}
                    className="aqua-button aqua-button-secondary"
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Results Section */}
          <div className="aqua-card">
            <h2 className="aqua-card-title">
              <Zap style={{width: '1.5rem', height: '1.5rem'}} />
              Analysis Results
            </h2>
            
            {!results && !isAnalyzing && (
              <div className="aqua-empty-state">
                <div className="aqua-state-icon">
                  <Droplets />
                </div>
                <p className="aqua-state-text">Upload an image to see your pool chemistry analysis</p>
              </div>
            )}

            {isAnalyzing && (
              <div className="aqua-loading-state">
                <div className="aqua-state-icon loading">
                  <Loader2 style={{animation: 'spin 1s linear infinite'}} />
                </div>
                <p className="aqua-state-text">AI is analyzing your test strip...</p>
                <p className="aqua-loading-subtext">This may take a few moments</p>
              </div>
            )}

            {results && !results.error && (
              <div className="aqua-results">
                {/* Status Overview */}
                <div className="aqua-status-card">
                  <div className="aqua-status-header">
                    <h3 className="aqua-status-title">Pool Status</h3>
                    {getStatusIcon(results.status)}
                  </div>
                  <p className={`aqua-status-value ${results.status}`}>
                    {results.status}
                  </p>
                </div>

                {/* Confidence & Quality Info */}
                {results.confidence && (
                  <div className="aqua-status-card" style={{fontSize: '0.875rem'}}>
                    <h4 style={{color: '#cbd5e1', marginBottom: '0.5rem'}}>Analysis Confidence</h4>
                    <div style={{display: 'flex', gap: '1rem'}}>
                      <span style={{color: 'white'}}>Chlorine: <strong style={{color: results.confidence.chlorine === 'High' ? '#34d399' : results.confidence.chlorine === 'Medium' ? '#facc15' : '#f87171'}}>{results.confidence.chlorine}</strong></span>
                      <span style={{color: 'white'}}>pH: <strong style={{color: results.confidence.ph === 'High' ? '#34d399' : results.confidence.ph === 'Medium' ? '#facc15' : '#f87171'}}>{results.confidence.ph}</strong></span>
                      {results.confidence.overall && (
                        <span style={{color: 'white'}}>Overall: <strong style={{color: results.confidence.overall === 'High' ? '#34d399' : results.confidence.overall === 'Medium' ? '#facc15' : '#f87171'}}>{results.confidence.overall}</strong></span>
                      )}
                    </div>
                  </div>
                )}

                {/* Chemical Levels */}
                <div className="aqua-metrics">
                  <div className="aqua-metric ph">
                    <p className="aqua-metric-label">pH Level</p>
                    <p className="aqua-metric-value">{results.phLevel}</p>
                    <p className="aqua-metric-range">Optimal: 7.2-7.6</p>
                  </div>
                  
                  <div className="aqua-metric chlorine">
                    <p className="aqua-metric-label">Chlorine</p>
                    <p className="aqua-metric-value">{results.chlorineLevel} ppm</p>
                    <p className="aqua-metric-range">Optimal: 1.0-3.0 ppm</p>
                  </div>
                  
                  {results.imageQuality && (
                    <div className="aqua-metric alkalinity">
                      <p className="aqua-metric-label">Image Quality</p>
                      <p className="aqua-metric-value">{Math.round(results.imageQuality.score * 100)}%</p>
                      <p className="aqua-metric-range">Brightness: {Math.round(results.imageQuality.brightness)}</p>
                    </div>
                  )}
                </div>

                {/* Recommendations */}
                <div className="aqua-recommendations">
                  <h3 className="aqua-recommendations-title">Recommendations</h3>
                  <ul className="aqua-recommendations-list">
                    {results.recommendations.map((rec, index) => (
                      <li key={index} className="aqua-recommendation">
                        <CheckCircle />
                        <span className="aqua-recommendation-text">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {results && results.error && (
              <div className="aqua-empty-state">
                <div className="aqua-state-icon">
                  <AlertTriangle style={{color: '#f87171'}} />
                </div>
                <p className="aqua-state-text" style={{color: '#f87171', marginBottom: '1rem'}}>
                  {results.message}
                </p>
                {results.suggestions && (
                  <div style={{textAlign: 'left', maxWidth: '400px', margin: '0 auto'}}>
                    <h4 style={{color: '#cbd5e1', fontSize: '1rem', marginBottom: '0.5rem'}}>Suggestions:</h4>
                    <ul style={{color: '#94a3b8', fontSize: '0.875rem'}}>
                      {results.suggestions.map((suggestion, index) => (
                        <li key={index} style={{marginBottom: '0.25rem'}}>{suggestion}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="aqua-footer">
          <p>
            Powered by Corvex Analytics • Keep your pool crystal clear and safe
          </p>
        </div>
      </div>
    </div>
  );
};

export default AquaLens;