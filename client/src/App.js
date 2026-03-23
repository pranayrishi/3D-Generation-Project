import React, { useState } from 'react';
import './App.css';
import ModelGenerator from './components/ModelGenerator';
import ModelViewer from './components/ModelViewer';
import ExportPanel from './components/ExportPanel';

function App() {
  const [modelData, setModelData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGenerate = async (requestData) => {
    setLoading(true);
    setError(null);
    setModelData(null);

    try {
      // Handle both old format (string) and new format (object)
      const payload = typeof requestData === 'string' 
        ? { description: requestData }
        : requestData;

      const response = await fetch('http://localhost:5000/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate model');
      }

      setModelData(data);
    } catch (err) {
      setError(err.message);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>🔧 Professional AI CAD Generator</h1>
        <p>Create highly detailed, professional-grade 3D CAD models with AI</p>
      </header>

      <div className="App-content">
        <ModelGenerator 
          onGenerate={handleGenerate} 
          loading={loading}
          error={error}
        />

        {modelData && (
          <div className="model-section">
            <ModelViewer modelData={modelData} />
            <ExportPanel modelData={modelData} />
          </div>
        )}
      </div>

      <footer className="App-footer">
        <p>Powered by OpenAI GPT-4 & Three.js</p>
      </footer>
    </div>
  );
}

export default App;
