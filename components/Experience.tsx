import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, OrbitControls, ContactShadows, Float, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { Foliage } from './Foliage';
import { Ornaments } from './Ornaments';
import { Polaroids } from './Polaroids';
import { TreeState } from '../types';

interface ExperienceProps {
  treeState: TreeState;
  handPosition: { x: number, y: number };
}

const SceneContent: React.FC<{ treeState: TreeState, handPosition: { x: number, y: number } }> = ({ treeState, handPosition }) => {
  // Lerp progress value for smooth transitions
  const progress = useRef(0);
  
  // Camera Rig Group
  const rigRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    // Animate Progress
    const target = treeState === TreeState.FORMED ? 1 : 0;
    progress.current = THREE.MathUtils.lerp(progress.current, target, delta * 2.0);

    // Animate Camera Rig based on Hand Position
    // handPosition x/y are -1 to 1.
    if (rigRef.current) {
        // Inverse X for natural feel (move hand right, rotate tree left to see right side)
        const targetRotY = -handPosition.x * 0.5; 
        const targetRotX = -handPosition.y * 0.2;
        
        rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, targetRotY, delta * 2);
        rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, targetRotX, delta * 2);
    }
  });

  return (
    <group ref={rigRef}>
      <Float speed={2} rotationIntensity={0.1} floatIntensity={0.2}>
        <group position={[0, -2, 0]}>
            {/* The Tree Components */}
            <Foliage progress={progress.current} />
            <Ornaments progress={progress.current} />
            <Polaroids progress={progress.current} />
            
            {/* Topper */}
            <mesh position={[0, 7.5, 0]} scale={progress.current}>
                <octahedronGeometry args={[0.8]} />
                <meshStandardMaterial color="#FFD700" metalness={1} roughness={0} emissive="#FFD700" emissiveIntensity={0.5} />
            </mesh>
        </group>
      </Float>
    </group>
  );
};

export const Experience: React.FC<ExperienceProps> = ({ treeState, handPosition }) => {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 4, 20], fov: 45 }}
      dpr={[1, 2]} // Optimization for varying screens
      gl={{ antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}
    >
      <color attach="background" args={['#011405']} /> {/* Very Dark Emerald/Black BG */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={10} color="#FFD700" castShadow />
      <pointLight position={[-10, -10, -10]} intensity={5} color="#046307" />
      
      <Environment preset="lobby" background={false} blur={0.8} />

      <SceneContent treeState={treeState} handPosition={handPosition} />
      
      <ContactShadows resolution={1024} scale={50} blur={2} opacity={0.5} far={10} color="#000000" />
      
      {/* Post Processing for Luxury Bloom */}
      <EffectComposer disableNormalPass>
        <Bloom luminanceThreshold={0.8} mipmapBlur intensity={1.5} radius={0.6} color="#FFD700" />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>

      <OrbitControls 
        enablePan={false} 
        enableZoom={true} 
        minPolarAngle={Math.PI / 4} 
        maxPolarAngle={Math.PI / 1.5}
        makeDefault
      />
    </Canvas>
  );
};
