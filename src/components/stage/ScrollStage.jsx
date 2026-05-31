import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { GlobalCanvas, ScrollScene, UseCanvas, useScrollbar } from '@14islands/r3f-scroll-rig';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uReveal;
  uniform float uPlaneAspect;
  uniform float uImageAspect;
  uniform vec2 uFocalPoint;
  uniform vec3 uAccent;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv, float planeAspect, float imageAspect, vec2 focalPoint) {
    vec2 scale = vec2(1.0);
    if (planeAspect > imageAspect) {
      scale.y = imageAspect / planeAspect;
    } else {
      scale.x = planeAspect / imageAspect;
    }
    return clamp((uv - 0.5) * scale + focalPoint, vec2(0.001), vec2(0.999));
  }

  float scanLine(vec2 uv) {
    float head = fract(uReveal * 1.18 + 0.08);
    return smoothstep(0.018, 0.0, abs(uv.y - head));
  }

  void main() {
    vec2 sampleUv = coverUv(vUv, uPlaneAspect, uImageAspect, uFocalPoint);
    vec4 image = texture2D(uTexture, sampleUv);
    float verticalReveal = smoothstep(-0.12, 0.14, uReveal + vUv.y - 0.12);
    float sideReveal = smoothstep(0.08, 0.58, uReveal + 0.18 - abs(vUv.x - 0.5));
    float revealMask = min(verticalReveal, sideReveal);
    float edge = scanLine(vUv) * smoothstep(0.05, 0.8, uReveal);
    vec3 base = mix(vec3(0.018, 0.017, 0.015), image.rgb, revealMask);
    vec3 color = mix(base, uAccent, edge * 0.24);
    color += vec3(edge * 0.06);
    gl_FragColor = vec4(color, mix(0.1, 1.0, revealMask));
  }
`;

function usePointerTilt() {
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (event) => {
      pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return pointer;
}

function HandheldCameraRig() {
  const { camera } = useThree();
  const pointer = usePointerTilt();

  useFrame((_, delta) => {
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.current.x * 0.045, 2.8, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, pointer.current.y * -0.032, 2.8, delta);
    camera.rotation.z = THREE.MathUtils.damp(camera.rotation.z, pointer.current.x * -0.0045, 3.2, delta);
  });

  return null;
}

function LightRibbon({ length = 9, position, rotation = [0, 0, 0], color = '#D65A2A', opacity = 0.34 }) {
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[length, 0.026]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} />
    </mesh>
  );
}

function GalleryHall({ projects }) {
  const group = useRef(null);
  const pointer = usePointerTilt();
  const { size } = useThree();
  const { scroll } = useScrollbar();
  const width = Math.max(8.4, size.width * 0.01);
  const height = Math.max(5.4, size.height * 0.01);
  const projectDepths = projects.map((project) => project.visual.depth);
  const frames = useMemo(() => Array.from({ length: 16 }, (_, index) => index), []);

  useFrame((_, delta) => {
    if (!group.current) return;
    const progress = scroll.progress || 0;
    group.current.position.z = THREE.MathUtils.damp(group.current.position.z, progress * 1.1, 1.8, delta);
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, pointer.current.x * 0.025, 2.2, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, pointer.current.y * -0.014, 2.2, delta);
  });

  return (
    <>
      <color attach="background" args={['#080807']} />
      <fog attach="fog" args={['#080807', 8, 24]} />
      <ambientLight intensity={0.82} />
      <directionalLight position={[2.4, 4.6, 5.2]} intensity={1.55} color="#F3EEE5" />
      <pointLight position={[-3.2, 1.4, -3.4]} intensity={10} color="#D65A2A" />
      <pointLight position={[3.6, 1.8, -10]} intensity={7} color="#F3EEE5" />
      <group ref={group} position={[0, 0, -4]}>
        <mesh position={[0, -height * 0.44, -8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width * 1.35, 24]} />
          <meshStandardMaterial color="#11100d" roughness={0.72} metalness={0.08} />
        </mesh>
        <mesh position={[0, height * 0.43, -8]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width * 1.18, 24]} />
          <meshBasicMaterial color="#F3EEE5" transparent opacity={0.045} />
        </mesh>
        <LightRibbon length={width * 0.76} position={[0, -height * 0.34, -2.4]} rotation={[-Math.PI / 2, 0, 0]} />
        <LightRibbon length={width * 0.72} position={[0, height * 0.28, -5.8]} color="#F3EEE5" opacity={0.16} />
        <LightRibbon length={width * 0.72} position={[0, height * 0.28, -11.4]} color="#D65A2A" opacity={0.24} />
        {frames.map((index) => {
          const z = -1.2 - index * 1.35;
          const warm = index % 3 === 0;
          return (
            <group key={index} position={[0, -0.08, z]}>
              <mesh position={[-width * 0.46, 0, 0]} rotation={[0, 0.17, 0]}>
                <boxGeometry args={[0.028, height * 0.78, 0.62]} />
                <meshBasicMaterial color={warm ? '#D65A2A' : '#F3EEE5'} transparent opacity={warm ? 0.16 : 0.075} />
              </mesh>
              <mesh position={[width * 0.46, 0, 0]} rotation={[0, -0.17, 0]}>
                <boxGeometry args={[0.028, height * 0.78, 0.62]} />
                <meshBasicMaterial color="#F3EEE5" transparent opacity={0.07} />
              </mesh>
              <mesh position={[0, -height * 0.34, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[width * 0.82, 0.012]} />
                <meshBasicMaterial color={warm ? '#D65A2A' : '#F3EEE5'} transparent opacity={warm ? 0.22 : 0.095} />
              </mesh>
            </group>
          );
        })}
        {projectDepths.map((depth, index) => (
          <group key={depth} position={[0, -0.2, depth * 0.82]}>
            <mesh>
              <boxGeometry args={[0.06, 0.06, 0.06]} />
              <meshBasicMaterial color={index % 2 ? '#F3EEE5' : '#D65A2A'} transparent opacity={0.7} />
            </mesh>
            <LightRibbon length={width * 0.34} position={[0, -0.22, 0]} rotation={[-Math.PI / 2, 0, 0]} opacity={0.18} />
          </group>
        ))}
      </group>
      <HandheldCameraRig />
    </>
  );
}

function GalleryFrame({ project, scale, scrollState, index }) {
  const mesh = useRef(null);
  const material = useRef(null);
  const frame = useRef(null);
  const texture = useLoader(THREE.TextureLoader, project.image);
  const pointer = usePointerTilt();
  const uniforms = useMemo(() => ({
    uTexture: { value: texture },
    uTime: { value: 0 },
    uReveal: { value: 0 },
    uPlaneAspect: { value: 1 },
    uImageAspect: { value: project.visual.imageAspect },
    uFocalPoint: { value: new THREE.Vector2(...project.visual.focalPoint) },
    uAccent: { value: new THREE.Color(project.visual.accent) },
  }), [project, texture]);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.anisotropy = 8;
  }, [texture]);

  useFrame((state, delta) => {
    const targetReveal = THREE.MathUtils.clamp((scrollState.visibility + 0.12) * 0.88, 0, 1);
    if (material.current) {
      material.current.uniforms.uTime.value = state.clock.elapsedTime;
      material.current.uniforms.uPlaneAspect.value = Math.max(0.2, scale.x / Math.max(scale.y, 0.0001));
      material.current.uniforms.uReveal.value = THREE.MathUtils.damp(
        material.current.uniforms.uReveal.value,
        targetReveal,
        4.8,
        delta,
      );
    }
    if (frame.current) {
      const side = project.visual.side === 'left' ? -1 : 1;
      frame.current.rotation.y = THREE.MathUtils.damp(frame.current.rotation.y, side * -0.018 + pointer.current.x * 0.035, 3.4, delta);
      frame.current.rotation.x = THREE.MathUtils.damp(frame.current.rotation.x, pointer.current.y * -0.018, 3.4, delta);
      frame.current.position.z = THREE.MathUtils.damp(frame.current.position.z, 0.04 + targetReveal * 0.08 + index * 0.006, 3.2, delta);
    }
  });

  return (
    <group ref={frame} scale={scale} renderOrder={10 + index}>
      <mesh position={[0.018, -0.018, -0.018]}>
        <planeGeometry args={[1.025, 1.035]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.28} />
      </mesh>
      <mesh>
        <planeGeometry args={[1, 1, 72, 48]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
        />
      </mesh>
      <mesh position={[0, 0, 0.018]}>
        <planeGeometry args={[1.035, 1.048]} />
        <meshBasicMaterial color={project.visual.accent} transparent opacity={0.1} wireframe />
      </mesh>
    </group>
  );
}

function CodeGate({ project, scale, scrollState }) {
  const group = useRef(null);
  const pointer = usePointerTilt();

  useFrame((_, delta) => {
    const reveal = THREE.MathUtils.clamp((scrollState.visibility + 0.08) * 0.9, 0, 1);
    if (!group.current) return;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, pointer.current.x * 0.045, 3.2, delta);
    group.current.rotation.z = THREE.MathUtils.damp(group.current.rotation.z, reveal * 0.035, 2.8, delta);
  });

  return (
    <group ref={group} scale={scale} renderOrder={20}>
      <mesh>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial color="#11100d" roughness={0.48} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.02, 0.05]} rotation={[0.42, 0.18, 0.2]}>
        <torusKnotGeometry args={[0.18, 0.052, 130, 18]} />
        <meshStandardMaterial color={project.visual.accent} emissive="#4a1608" roughness={0.25} metalness={0.2} />
      </mesh>
      {[-0.28, -0.18, -0.08, 0.08, 0.22, 0.32].map((y, index) => (
        <mesh key={y} position={[-0.02, y, 0.07]}>
          <boxGeometry args={[index % 2 ? 0.54 : 0.38, 0.008, 0.008]} />
          <meshBasicMaterial color={index % 2 ? '#F3EEE5' : project.visual.accent} transparent opacity={0.76} />
        </mesh>
      ))}
    </group>
  );
}

function ProjectArtwork({ project, scale, scrollState, index }) {
  if (project.codePlaceholder) {
    return <CodeGate project={project} scale={scale} scrollState={scrollState} />;
  }

  return <GalleryFrame project={project} scale={scale} scrollState={scrollState} index={index} />;
}

export default function ScrollStage({ artRefs, profile }) {
  return (
    <div className="stage-canvas" aria-hidden="true">
      <GlobalCanvas
        scaleMultiplier={0.01}
        camera={{ fov: 42, near: 0.01, far: 60 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none', zIndex: 0 }}
      >
        <Suspense fallback={null}>
          <GalleryHall projects={profile.projects} />
        </Suspense>
      </GlobalCanvas>
      <UseCanvas>
        <Suspense fallback={null}>
          {profile.projects.map((project, index) => (
            <ScrollScene key={project.slug} track={artRefs[index]} hideOffscreen={false}>
              {(props) => (
                <ProjectArtwork
                  project={project}
                  index={index}
                  scale={props.scale}
                  scrollState={props.scrollState}
                />
              )}
            </ScrollScene>
          ))}
        </Suspense>
      </UseCanvas>
    </div>
  );
}
