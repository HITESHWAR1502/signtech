import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';

interface AvatarPanelProps {
  isVisible: boolean;
  avatarEvent: any;
}

export const AvatarPanel: React.FC<AvatarPanelProps> = ({ isVisible, avatarEvent }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current || !isVisible) return;

    // Simple Three.js wireframe/mock skeleton scaffolding
    const scene = new THREE.Scene();
    scene.background = null; // transparent

    // Camera setup
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 5;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(200, 200);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);

    // Mock Object (Instead of full .gltf, we'll draw a wireframe cylinder as the body)
    const geometry = new THREE.CylinderGeometry(0.5, 0.5, 2, 16);
    const material = new THREE.MeshBasicMaterial({ color: 0x3b82f6, wireframe: true });
    const skeletonMock = new THREE.Mesh(geometry, material);
    scene.add(skeletonMock);

    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      
      // Simulate "signing" motion if an event arrived
      if (avatarEvent) {
        skeletonMock.rotation.x += 0.05;
        skeletonMock.rotation.y += 0.05;
      } else {
        // Idling
        skeletonMock.rotation.y += 0.01;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [isVisible, avatarEvent]);

  if (!isVisible) return null;

  return (
    <div className="absolute top-20 right-4 w-[200px] h-[200px] bg-black/40 rounded-2xl shadow-xl overflow-hidden pointer-events-auto border border-gray-600 backdrop-blur-md">
      <div className="w-full bg-gray-900/90 py-1 text-center text-xs font-bold text-gray-400 select-none cursor-move rounded-t-2xl">
        Virtual Signer
      </div>
      <div 
        ref={mountRef} 
        style={{ width: '100%', height: 'calc(100% - 24px)' }} 
      />
    </div>
  );
};
