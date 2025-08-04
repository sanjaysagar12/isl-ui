"use client";

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FBXLoader, OrbitControls } from 'three-stdlib';

interface FBXViewerProps {
  modelPath: string;
  playAnimation?: boolean;
}

export default function FBXViewer({ modelPath, playAnimation = true }: FBXViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const animationMixerRef = useRef<THREE.AnimationMixer | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const frameIdRef = useRef<number | null>(null);
  const modelRef = useRef<THREE.Object3D | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f0f0);
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      60, // Reduced FOV for less distortion
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    // Set initial standardized camera position
    camera.position.set(0, 2.5, 6);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Limit pixel ratio for performance
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block'; // Prevent inline spacing issues
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    rendererRef.current = renderer;
    mountRef.current.appendChild(renderer.domElement);

    // Add orbit controls for better interaction
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.maxPolarAngle = Math.PI * 0.8; // Limit vertical rotation to prevent going under the model
    controls.minPolarAngle = Math.PI * 0.1; // Prevent going too high above
    controls.minDistance = 3; // Standardized minimum zoom
    controls.maxDistance = 15; // Standardized maximum zoom
    // Don't set target here - will be set after model loads

    // Lighting - improved for better model visibility
    const ambientLight = new THREE.AmbientLight(0x404040, 0.8); // Increased ambient light
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0); // Increased intensity
    directionalLight.position.set(5, 10, 5); // Better position for ISL models
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Add a second light from the other side for better illumination
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
    fillLight.position.set(-5, 5, 5);
    scene.add(fillLight);

    const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.3);
    scene.add(hemisphereLight);

    // Add a ground plane for better visual reference
    const groundGeometry = new THREE.PlaneGeometry(10, 10);
    const groundMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xffffff, 
      transparent: true, 
      opacity: 0.1 
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2; // Rotate to be horizontal
    ground.position.y = 0;
    ground.receiveShadow = true;
    scene.add(ground);

    // Load FBX model
    const loadFBX = async () => {
      try {
        console.log('Loading FBX model:', modelPath);
        const loader = new FBXLoader();
        
        // Clear previous model
        if (modelRef.current) {
          scene.remove(modelRef.current);
        }
        
        const object = await loader.loadAsync(modelPath);
        console.log('FBX loaded successfully:', object);
        console.log('Animations found:', object.animations.length);
        modelRef.current = object;
        
        // Get the bounding box to normalize model size and position
        const box = new THREE.Box3().setFromObject(object);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        console.log('Original bounding box:', { min: box.min, max: box.max, size, center });
        
        // Calculate scale to normalize all models to same size (target height: 4 units)
        const targetHeight = 4;
        const currentHeight = size.y;
        const normalizedScale = currentHeight > 0 ? targetHeight / currentHeight : 0.01;
        console.log('Scale calculation:', { currentHeight, targetHeight, normalizedScale });
        
        // Apply normalized scale
        object.scale.setScalar(normalizedScale);
        
        // Recalculate bounding box after scaling
        const scaledBox = new THREE.Box3().setFromObject(object);
        const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
        console.log('After scaling:', { scaledBox, scaledCenter });
        
        // Center the model at origin and place it on the ground
        const finalPosition = new THREE.Vector3(
          -scaledCenter.x,
          -scaledBox.min.y, // Place model feet on ground (y=0)
          -scaledCenter.z
        );
        object.position.copy(finalPosition);
        console.log('Final position:', finalPosition);
        
        // Enable shadows
        object.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        
        scene.add(object);
        console.log('Model added to scene');

        // Setup animations
        if (playAnimation && object.animations.length > 0) {
          console.log('Setting up animations:', object.animations.length);
          const mixer = new THREE.AnimationMixer(object);
          animationMixerRef.current = mixer;

          // Play all animations
          object.animations.forEach((clip, index) => {
            console.log(`Playing animation ${index}:`, clip.name);
            const action = mixer.clipAction(clip);
            action.setLoop(THREE.LoopRepeat, Infinity);
            action.play();
          });
        } else {
          console.log('No animations to play or playAnimation is false');
        }
        
        // Set standardized camera position and controls target after model is loaded
        camera.position.set(0, 2.5, 6);
        camera.lookAt(0, 2, 0);
        controls.target.set(0, 2, 0); // Set target to upper body level
        camera.updateProjectionMatrix();
        controls.update();
        
      } catch (error) {
        console.error('Error loading FBX:', error);
        console.log('Falling back to placeholder cube');
        
        // Fallback: Create a placeholder animated cube
        const geometry = new THREE.BoxGeometry(1, 2, 1); // Make it more human-like proportions
        const material = new THREE.MeshLambertMaterial({ 
          color: 0x00ff00,
          transparent: true,
          opacity: 0.8 
        });
        const cube = new THREE.Mesh(geometry, material);
        cube.position.set(0, 1, 0); // Position it above ground
        cube.castShadow = true;
        cube.receiveShadow = true;
        scene.add(cube);
        modelRef.current = cube;

        // Set camera and controls for fallback
        camera.position.set(0, 2.5, 6);
        camera.lookAt(0, 2, 0);
        controls.target.set(0, 2, 0);
        camera.updateProjectionMatrix();
        controls.update();

        // Create a simple rotation animation for fallback
        if (playAnimation) {
          const mixer = new THREE.AnimationMixer(cube);
          animationMixerRef.current = mixer;

          const times = [0, 2];
          const rotationTrack = new THREE.NumberKeyframeTrack(
            '.rotation[y]',
            times,
            [0, Math.PI * 2]
          );

          const clip = new THREE.AnimationClip('rotation', 2, [rotationTrack]);
          const action = mixer.clipAction(clip);
          action.setLoop(THREE.LoopRepeat, Infinity);
          action.play();
        }
      }
    };

    loadFBX();

    // Animation loop
    const clock = new THREE.Clock();
    const animate = () => {
      frameIdRef.current = requestAnimationFrame(animate);
      
      const delta = clock.getDelta();
      if (animationMixerRef.current) {
        animationMixerRef.current.update(delta);
      }

      // Update controls
      controls.update();

      renderer.render(scene, camera);
    };
    animate();

    // Handle resize
    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current) return;
      
      const width = mountRef.current.clientWidth;
      const height = mountRef.current.clientHeight;
      
      // Ensure minimum dimensions to prevent issues
      const finalWidth = Math.max(width, 100);
      const finalHeight = Math.max(height, 100);
      
      camera.aspect = finalWidth / finalHeight;
      camera.updateProjectionMatrix();
      rendererRef.current.setSize(finalWidth, finalHeight);
      rendererRef.current.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      
      if (frameIdRef.current) {
        cancelAnimationFrame(frameIdRef.current);
      }
      
      // Dispose controls
      controls.dispose();
      
      if (rendererRef.current && mountRef.current) {
        mountRef.current.removeChild(rendererRef.current.domElement);
        rendererRef.current.dispose();
      }
      
      if (animationMixerRef.current) {
        animationMixerRef.current.stopAllAction();
      }
      
      if (modelRef.current && sceneRef.current) {
        sceneRef.current.remove(modelRef.current);
      }
    };
  }, [modelPath, playAnimation]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div 
        ref={mountRef} 
        className="w-full h-full bg-gray-900"
        style={{ 
          minHeight: '100%',
          position: 'relative',
          overflow: 'hidden'
        }}
      />
      <div className="absolute top-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
        Model: {modelPath.split('/').pop()}
      </div>
      <div className="absolute bottom-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
        3D Animation View
      </div>
      <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
        Drag to rotate • Scroll to zoom • Right-click to pan
      </div>
    </div>
  );
}
