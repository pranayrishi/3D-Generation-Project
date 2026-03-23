import React, { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Grid } from '@react-three/drei';
import * as THREE from 'three';
import './ModelViewer.css';

const Model = ({ modelData }) => {
  const [meshes, setMeshes] = useState([]);

  useEffect(() => {
    if (!modelData || !modelData.code) return;

    try {
      // Execute the generated code to get mesh definitions
      // eslint-disable-next-line no-new-func
      const func = new Function('THREE', modelData.code + '\nreturn createModel();');
      const meshDefinitions = func(THREE);
      
      // Handle both array and single object returns
      const meshArray = Array.isArray(meshDefinitions) ? meshDefinitions : [meshDefinitions];
      setMeshes(meshArray);
    } catch (error) {
      console.error('Error creating model:', error);
      console.error('Generated code:', modelData.code);
      setMeshes([]);
    }
  }, [modelData]);

  return (
    <>
      {meshes.map((mesh, index) => {
        // Handle direct geometry objects from advanced generation
        if (mesh.geometry instanceof THREE.BufferGeometry) {
          return (
            <mesh
              key={index}
              position={mesh.position || [0, 0, 0]}
              rotation={mesh.rotation || [0, 0, 0]}
              geometry={mesh.geometry}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial 
                color={mesh.color || 0x00ff00}
                metalness={mesh.metalness || 0.3}
                roughness={mesh.roughness || 0.4}
                transparent={mesh.transparent || false}
                opacity={mesh.opacity || 1.0}
              />
            </mesh>
          );
        }
        
        // Handle legacy geometry type definitions
        let geometry;
        if (mesh.geometry && mesh.geometry.type) {
          switch (mesh.geometry.type) {
            case 'BoxGeometry':
              geometry = new THREE.BoxGeometry(...(mesh.geometry.args || [1, 1, 1]));
              break;
            case 'SphereGeometry':
              geometry = new THREE.SphereGeometry(...(mesh.geometry.args || [1, 32, 32]));
              break;
            case 'CylinderGeometry':
              geometry = new THREE.CylinderGeometry(...(mesh.geometry.args || [1, 1, 2, 32]));
              break;
            case 'ConeGeometry':
              geometry = new THREE.ConeGeometry(...(mesh.geometry.args || [1, 2, 32]));
              break;
            case 'TorusGeometry':
              geometry = new THREE.TorusGeometry(...(mesh.geometry.args || [1, 0.4, 16, 100]));
              break;
            case 'TorusKnotGeometry':
              geometry = new THREE.TorusKnotGeometry(...(mesh.geometry.args || [1, 0.4, 100, 16]));
              break;
            case 'PlaneGeometry':
              geometry = new THREE.PlaneGeometry(...(mesh.geometry.args || [1, 1]));
              break;
            case 'RingGeometry':
              geometry = new THREE.RingGeometry(...(mesh.geometry.args || [0.5, 1, 32]));
              break;
            case 'TetrahedronGeometry':
              geometry = new THREE.TetrahedronGeometry(...(mesh.geometry.args || [1]));
              break;
            case 'OctahedronGeometry':
              geometry = new THREE.OctahedronGeometry(...(mesh.geometry.args || [1]));
              break;
            case 'DodecahedronGeometry':
              geometry = new THREE.DodecahedronGeometry(...(mesh.geometry.args || [1]));
              break;
            case 'IcosahedronGeometry':
              geometry = new THREE.IcosahedronGeometry(...(mesh.geometry.args || [1]));
              break;
            default:
              geometry = new THREE.BoxGeometry(1, 1, 1);
          }
        } else {
          geometry = new THREE.BoxGeometry(1, 1, 1);
        }

        return (
          <mesh
            key={index}
            position={mesh.position || [0, 0, 0]}
            rotation={mesh.rotation || [0, 0, 0]}
            geometry={geometry}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial 
              color={mesh.color || 0x00ff00}
              metalness={mesh.metalness || 0.3}
              roughness={mesh.roughness || 0.4}
              transparent={mesh.transparent || false}
              opacity={mesh.opacity || 1.0}
            />
          </mesh>
        );
      })}
    </>
  );
};

const ModelViewer = ({ modelData }) => {
  return (
    <div className="model-viewer">
      <div className="viewer-header">
        <h3>3D Preview</h3>
        <p>Use mouse to rotate, scroll to zoom</p>
      </div>
      
      <div className="canvas-container">
        <Canvas shadows>
          <PerspectiveCamera makeDefault position={[5, 5, 5]} />
          <OrbitControls 
            enableDamping
            dampingFactor={0.05}
            minDistance={2}
            maxDistance={20}
          />
          
          {/* Lighting */}
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[10, 10, 5]}
            intensity={1}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <pointLight position={[-10, -10, -5]} intensity={0.5} />
          
          {/* Grid */}
          <Grid 
            args={[20, 20]} 
            cellSize={0.5} 
            cellThickness={0.5} 
            cellColor="#6e6e6e"
            sectionSize={2}
            sectionThickness={1}
            sectionColor="#9d4b4b"
            fadeDistance={25}
            fadeStrength={1}
            followCamera={false}
          />
          
          {/* Model */}
          <Model modelData={modelData} />
        </Canvas>
      </div>
      
      <div className="viewer-info">
        <p><strong>Description:</strong> {modelData?.description}</p>
      </div>
    </div>
  );
};

export default ModelViewer;
