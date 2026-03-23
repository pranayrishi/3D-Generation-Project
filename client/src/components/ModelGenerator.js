import React, { useState } from 'react';
import './ModelGenerator.css';

const ModelGenerator = ({ onGenerate, loading, error }) => {
  const [description, setDescription] = useState('');
  const [referenceImage, setReferenceImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [enableRefinement, setEnableRefinement] = useState(true);

  const examplePrompts = [
    "1989 Batmobile with detailed body panels and curves",
    "Professional espresso machine with chrome details",
    "Detailed mechanical watch movement",
    "Sports car with aerodynamic body",
    "Professional DSLR camera body",
    "Architectural spiral staircase with railings"
  ];

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferenceImage(reader.result);
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setReferenceImage(null);
    setImagePreview(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (description.trim()) {
      onGenerate({
        description,
        referenceImage,
        enableRefinement
      });
    }
  };

  const handleExampleClick = (prompt) => {
    setDescription(prompt);
  };

  return (
    <div className="model-generator">
      <div className="generator-card">
        <h2>Describe Your 3D Model</h2>
        
        <form onSubmit={handleSubmit}>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the 3D model in detail... (e.g., '1989 Batmobile with sleek aerodynamic body, detailed panel lines, and accurate proportions')"
            rows="4"
            disabled={loading}
          />

          <div className="advanced-options">
            <div className="option-group">
              <label className="image-upload-label">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={loading}
                  style={{ display: 'none' }}
                />
                <span className="upload-icon">📷</span>
                <span>Add Reference Image (Optional)</span>
              </label>
              {imagePreview && (
                <div className="image-preview">
                  <img src={imagePreview} alt="Reference" />
                  <button type="button" onClick={removeImage} className="remove-image">×</button>
                </div>
              )}
            </div>

            <div className="option-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={enableRefinement}
                  onChange={(e) => setEnableRefinement(e.target.checked)}
                  disabled={loading}
                />
                <span>Enable AI Refinement (Slower, Higher Quality)</span>
              </label>
              <p className="option-hint">Refinement adds extra detail and improves accuracy</p>
            </div>
          </div>
          
          <button 
            type="submit" 
            disabled={loading || !description.trim()}
            className="generate-btn"
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Generating Professional CAD Model...
              </>
            ) : (
              <>
                <span>🔧</span>
                Generate Professional Model
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="error-message">
            <span>⚠️</span>
            {error}
          </div>
        )}

        <div className="examples">
          <h3>Try these examples:</h3>
          <div className="example-chips">
            {examplePrompts.map((prompt, index) => (
              <button
                key={index}
                onClick={() => handleExampleClick(prompt)}
                className="example-chip"
                disabled={loading}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelGenerator;
