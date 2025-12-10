import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Image, Text } from '@react-three/drei';
import { PolaroidData } from '../types';

interface PolaroidsProps {
  progress: number;
}

export const Polaroids: React.FC<PolaroidsProps> = ({ progress }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  const photos = useMemo<PolaroidData[]>(() => {
    const items: PolaroidData[] = [];
    const count = 12;
    const height = 10;
    const baseRadius = 5.5;

    for (let i = 0; i < count; i++) {
       // Chaos Position (Farther out)
       const cx = (Math.random() - 0.5) * 50;
       const cy = (Math.random() - 0.5) * 50;
       const cz = (Math.random() - 0.5) * 20 + 20; // Mostly in front
 
       // Tree Position (Scattered around)
       const y = Math.random() * height - (height/3);
       const yNorm = (y + height/2) / height;
       const currentRadius = (1 - yNorm/1.5) * baseRadius + 1.0;
       const angle = (i / count) * Math.PI * 2 + Math.random();
 
       const tx = Math.cos(angle) * currentRadius;
       const ty = y;
       const tz = Math.sin(angle) * currentRadius + 1; // Slightly offset

       items.push({
         chaosPos: [cx, cy, cz],
         treePos: [tx, ty, tz],
         imageUrl: `https://picsum.photos/200/200?random=${i}`,
         rotation: [0, 0, (Math.random() - 0.5) * 0.5]
       });
    }
    return items;
  }, []);

  useFrame(() => {
    if (!groupRef.current) return;
    const ease = progress < 0.5 ? 4.0 * progress * progress * progress : 1.0 - Math.pow(-2.0 * progress + 2.0, 3.0) / 2.0;
    
    // Animate children directly
    groupRef.current.children.forEach((child, i) => {
        const item = photos[i];
        if(!item) return;

        child.position.x = THREE.MathUtils.lerp(item.chaosPos[0], item.treePos[0], ease);
        child.position.y = THREE.MathUtils.lerp(item.chaosPos[1], item.treePos[1], ease);
        child.position.z = THREE.MathUtils.lerp(item.chaosPos[2], item.treePos[2], ease);

        // Look at center when formed, random rotation when chaos
        child.lookAt(0, child.position.y, 0);
        
        // Add the distinctive polaroid tilt
        child.rotation.z += item.rotation[2];
        
        // Chaos rotation override
        if (progress < 0.1) {
             child.rotation.x += 0.01;
             child.rotation.y += 0.01;
        }
    });
  });

  return (
    <group ref={groupRef}>
      {photos.map((photo, i) => (
        <group key={i}>
            {/* White Frame */}
            <mesh position={[0, 0, -0.01]}>
                <planeGeometry args={[1.2, 1.5]} />
                <meshStandardMaterial color="#fff" roughness={0.4} />
            </mesh>
            {/* Image */}
            <Image 
                url={photo.imageUrl} 
                position={[0, 0.1, 0]} 
                scale={[1, 1]} 
                transparent
                opacity={1}
            />
        </group>
      ))}
    </group>
  );
};
