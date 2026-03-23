import React, { useState } from 'react';
import * as THREE from 'three';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter';
import './ExportPanel.css';

const ExportPanel = ({ modelData }) => {
  const [exporting, setExporting] = useState(false);

  const createScene = () => {
    try {
      // Execute the generated code to get mesh definitions
      // eslint-disable-next-line no-new-func
      const func = new Function('THREE', modelData.code + '\nreturn createModel();');
      const meshDefinitions = func(THREE);
      
      const scene = new THREE.Scene();
      
      // Handle both array and single object returns
      const meshArray = Array.isArray(meshDefinitions) ? meshDefinitions : [meshDefinitions];
      
      meshArray.forEach((meshDef) => {
        let geometry;
        
        // Handle direct BufferGeometry objects from advanced generation
        if (meshDef.geometry instanceof THREE.BufferGeometry) {
          geometry = meshDef.geometry;
        } else if (meshDef.geometry && meshDef.geometry.type) {
          // Handle legacy geometry type definitions
          switch (meshDef.geometry.type) {
            case 'BoxGeometry':
              geometry = new THREE.BoxGeometry(...(meshDef.geometry.args || [1, 1, 1]));
              break;
            case 'SphereGeometry':
              geometry = new THREE.SphereGeometry(...(meshDef.geometry.args || [1, 32, 32]));
              break;
            case 'CylinderGeometry':
              geometry = new THREE.CylinderGeometry(...(meshDef.geometry.args || [1, 1, 2, 32]));
              break;
            case 'ConeGeometry':
              geometry = new THREE.ConeGeometry(...(meshDef.geometry.args || [1, 2, 32]));
              break;
            case 'TorusGeometry':
              geometry = new THREE.TorusGeometry(...(meshDef.geometry.args || [1, 0.4, 16, 100]));
              break;
            case 'TorusKnotGeometry':
              geometry = new THREE.TorusKnotGeometry(...(meshDef.geometry.args || [1, 0.4, 100, 16]));
              break;
            case 'PlaneGeometry':
              geometry = new THREE.PlaneGeometry(...(meshDef.geometry.args || [1, 1]));
              break;
            case 'RingGeometry':
              geometry = new THREE.RingGeometry(...(meshDef.geometry.args || [0.5, 1, 32]));
              break;
            case 'TetrahedronGeometry':
              geometry = new THREE.TetrahedronGeometry(...(meshDef.geometry.args || [1]));
              break;
            case 'OctahedronGeometry':
              geometry = new THREE.OctahedronGeometry(...(meshDef.geometry.args || [1]));
              break;
            case 'DodecahedronGeometry':
              geometry = new THREE.DodecahedronGeometry(...(meshDef.geometry.args || [1]));
              break;
            case 'IcosahedronGeometry':
              geometry = new THREE.IcosahedronGeometry(...(meshDef.geometry.args || [1]));
              break;
            default:
              geometry = new THREE.BoxGeometry(1, 1, 1);
          }
        } else {
          geometry = new THREE.BoxGeometry(1, 1, 1);
        }

        const material = new THREE.MeshStandardMaterial({ 
          color: meshDef.color || 0x00ff00 
        });
        const mesh = new THREE.Mesh(geometry, material);
        
        mesh.position.set(...(meshDef.position || [0, 0, 0]));
        mesh.rotation.set(...(meshDef.rotation || [0, 0, 0]));
        
        scene.add(mesh);
      });
      
      return scene;
    } catch (error) {
      console.error('Error creating scene:', error);
      return null;
    }
  };

  const downloadFile = (content, filename, type) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportSTL = () => {
    setExporting(true);
    try {
      const scene = createScene();
      if (!scene) throw new Error('Failed to create scene');
      
      const exporter = new STLExporter();
      const stlString = exporter.parse(scene);
      downloadFile(stlString, 'model.stl', 'text/plain');
    } catch (error) {
      console.error('Error exporting STL:', error);
      alert('Failed to export STL file');
    } finally {
      setExporting(false);
    }
  };

  const exportOBJ = () => {
    setExporting(true);
    try {
      const scene = createScene();
      if (!scene) throw new Error('Failed to create scene');
      
      const exporter = new OBJExporter();
      const objString = exporter.parse(scene);
      downloadFile(objString, 'model.obj', 'text/plain');
    } catch (error) {
      console.error('Error exporting OBJ:', error);
      alert('Failed to export OBJ file');
    } finally {
      setExporting(false);
    }
  };

  const exportJSON = () => {
    setExporting(true);
    try {
      const scene = createScene();
      if (!scene) throw new Error('Failed to create scene');
      
      const jsonString = JSON.stringify(scene.toJSON(), null, 2);
      downloadFile(jsonString, 'model.json', 'application/json');
    } catch (error) {
      console.error('Error exporting JSON:', error);
      alert('Failed to export JSON file');
    } finally {
      setExporting(false);
    }
  };

  const export3DS = () => {
    setExporting(true);
    try {
      const scene = createScene();
      if (!scene) throw new Error('Failed to create scene');
      
      // Create comprehensive 3DS-compatible data
      const meshData = [];
      scene.traverse((object) => {
        if (object.isMesh) {
          const geometry = object.geometry;
          const vertices = [];
          const faces = [];
          
          // Extract vertices
          const positionAttribute = geometry.attributes.position;
          for (let i = 0; i < positionAttribute.count; i++) {
            vertices.push({
              x: positionAttribute.getX(i),
              y: positionAttribute.getY(i),
              z: positionAttribute.getZ(i)
            });
          }
          
          // Extract faces
          if (geometry.index) {
            for (let i = 0; i < geometry.index.count; i += 3) {
              faces.push({
                a: geometry.index.getX(i),
                b: geometry.index.getX(i + 1),
                c: geometry.index.getX(i + 2)
              });
            }
          } else {
            for (let i = 0; i < positionAttribute.count; i += 3) {
              faces.push({ a: i, b: i + 1, c: i + 2 });
            }
          }
          
          meshData.push({
            name: object.name || 'Mesh_' + meshData.length,
            vertices: vertices,
            faces: faces,
            position: object.position.toArray(),
            rotation: object.rotation.toArray(),
            scale: object.scale.toArray(),
            material: {
              color: object.material.color.getHex(),
              metalness: object.material.metalness || 0,
              roughness: object.material.roughness || 0
            }
          });
        }
      });
      
      const data3DS = {
        format: '3DS',
        version: '1.0',
        generator: 'AI CAD Generator',
        meshes: meshData,
        metadata: {
          description: modelData.description || 'AI Generated CAD Model',
          created: new Date().toISOString(),
          vertexCount: meshData.reduce((sum, m) => sum + m.vertices.length, 0),
          faceCount: meshData.reduce((sum, m) => sum + m.faces.length, 0),
          meshCount: meshData.length
        }
      };
      
      const jsonString = JSON.stringify(data3DS, null, 2);
      downloadFile(jsonString, 'model.3ds.json', 'application/json');
    } catch (error) {
      console.error('Error exporting 3DS:', error);
      alert('Failed to export 3DS file');
    } finally {
      setExporting(false);
    }
  };

  const exportFormats = [
    {
      name: 'STL',
      description: 'Standard format for 3D printing',
      icon: '🖨️',
      action: exportSTL
    },
    {
      name: 'OBJ',
      description: 'Universal 3D model format',
      icon: '📦',
      action: exportOBJ
    },
    {
      name: '3DS',
      description: 'Editable CAD format for 3DS Max',
      icon: '🔧',
      action: export3DS
    },
    {
      name: 'JSON',
      description: 'Three.js scene format',
      icon: '📄',
      action: exportJSON
    }
  ];

  return (
    <div className="export-panel">
      <div className="panel-header">
        <h3>Export Model</h3>
        <p>Download in multiple formats</p>
      </div>

      <div className="export-options">
        {exportFormats.map((format) => (
          <button
            key={format.name}
            onClick={format.action}
            disabled={exporting}
            className="export-button"
          >
            <div className="export-icon">{format.icon}</div>
            <div className="export-info">
              <div className="export-name">{format.name}</div>
              <div className="export-description">{format.description}</div>
            </div>
            <div className="export-arrow">→</div>
          </button>
        ))}
      </div>

      <div className="panel-footer">
        <p>💡 <strong>Tip:</strong> STL files are best for 3D printing</p>
      </div>
    </div>
  );
};

export default ExportPanel;
