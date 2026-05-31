import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { GlobalCanvas, ScrollScene, UseCanvas, useScrollbar } from '@14islands/r3f-scroll-rig';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const pointerState = { x: 0, y: 0 };

const vertexShader = `
  uniform float uTime;
  uniform float uReveal;
  uniform float uDeconstruct;
  uniform float uSpread;
  uniform float uDepth;
  uniform vec2 uProximity;
  uniform float uProximityStrength;
  varying vec2 vUv;
  varying vec2 vCell;
  varying float vShard;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vUv = uv;
    vec2 grid = vec2(8.0, 6.0);
    vCell = floor(uv * grid);
    float h = hash(vCell);
    vec2 fromCenter = normalize((vCell / grid) - 0.5 + vec2(0.0001));
    float scramble = (1.0 - uReveal) * uDeconstruct;
    float pointerDistance = distance(uv, uProximity);
    float nearPointer = smoothstep(0.55, 0.0, pointerDistance) * uProximityStrength;

    vec3 pos = position;
    pos.xy += fromCenter * (0.1 + h * 0.24) * uSpread * scramble;
    pos.z += (h - 0.5) * uDepth * scramble + nearPointer * 0.08;
    pos.xy += (uv - 0.5) * nearPointer * 0.028;
    vShard = h;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const fragmentShader = `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uReveal;
  uniform float uDeconstruct;
  uniform float uPlaneAspect;
  uniform float uImageAspect;
  uniform vec2 uFocalPoint;
  uniform vec2 uProximity;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform vec3 uTertiary;
  uniform vec3 uInk;
  varying vec2 vUv;
  varying vec2 vCell;
  varying float vShard;

  vec2 coverUv(vec2 uv, float planeAspect, float imageAspect, vec2 focalPoint) {
    vec2 scale = vec2(1.0);
    if (planeAspect > imageAspect) {
      scale.y = imageAspect / planeAspect;
    } else {
      scale.x = planeAspect / imageAspect;
    }
    return clamp((uv - 0.5) * scale + focalPoint, vec2(0.001), vec2(0.999));
  }

  float gridLine(vec2 uv, vec2 cells) {
    vec2 g = abs(fract(uv * cells) - 0.5);
    float line = 1.0 - smoothstep(0.46, 0.5, min(g.x, g.y));
    return line;
  }

  void main() {
    vec2 sampleUv = coverUv(vUv, uPlaneAspect, uImageAspect, uFocalPoint);
    vec2 pixelUv = floor(sampleUv * 34.0) / 34.0;
    vec4 cleanImage = texture2D(uTexture, sampleUv);
    vec4 pixelImage = texture2D(uTexture, pixelUv);

    float verticalReveal = smoothstep(-0.08, 0.28, uReveal + vUv.y - 0.08);
    float sideReveal = smoothstep(0.04, 0.55, uReveal + 0.2 - abs(vUv.x - 0.5));
    float revealMask = min(verticalReveal, sideReveal);
    float proximity = smoothstep(0.58, 0.0, distance(vUv, uProximity));
    float graphicPhase = (1.0 - revealMask) * uDeconstruct;
    float line = gridLine(vUv, vec2(8.0, 6.0)) * graphicPhase;
    vec3 candyBlock = mix(uPrimary, uSecondary, step(0.35, vShard));
    candyBlock = mix(candyBlock, uTertiary, step(0.72, vShard));
    vec3 imageColor = mix(pixelImage.rgb, cleanImage.rgb, smoothstep(0.35, 1.0, uReveal));
    vec3 color = mix(candyBlock, imageColor, revealMask);
    color = mix(color, uInk, line * 0.34);
    color += proximity * vec3(0.06, 0.04, 0.02);

    float alpha = mix(0.78, 1.0, revealMask) * smoothstep(0.02, 0.16, uReveal + 0.08);
    gl_FragColor = vec4(color, alpha);
  }
`;

function usePointerField() {
  const pointer = useRef(pointerState);

  useEffect(() => {
    const onMove = (event) => {
      pointerState.x = THREE.MathUtils.clamp(event.clientX / window.innerWidth, 0, 1);
      pointerState.y = THREE.MathUtils.clamp(1 - event.clientY / window.innerHeight, 0, 1);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return pointer;
}

function HandheldCameraRig({ intensity = 1 }) {
  const { camera } = useThree();
  const pointer = usePointerField();

  useFrame((_, delta) => {
    const nx = (pointer.current.x - 0.5) * 2;
    const ny = (pointer.current.y - 0.5) * 2;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, nx * 0.13 * intensity, 3.1, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, ny * 0.08 * intensity, 3.1, delta);
    camera.rotation.z = THREE.MathUtils.damp(camera.rotation.z, nx * -0.012 * intensity, 3.4, delta);
  });

  return null;
}

function CandyRibbon({ color, position, rotation = [0, 0, 0], length = 5.5, width = 0.04, opacity = 0.42 }) {
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[length, width]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} />
    </mesh>
  );
}

function ColorPortal({ color, secondary, index, width, height }) {
  return (
    <group position={[0, 0, -2 - index * 2.6]}>
      <mesh position={[-width * 0.42, 0, 0]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.04, height * 0.72, 0.6]} />
        <meshBasicMaterial color={color} transparent opacity={0.26} />
      </mesh>
      <mesh position={[width * 0.42, 0, 0]} rotation={[0, -0.2, 0]}>
        <boxGeometry args={[0.04, height * 0.72, 0.6]} />
        <meshBasicMaterial color={secondary} transparent opacity={0.22} />
      </mesh>
      <CandyRibbon color={color} position={[0, -height * 0.34, 0]} rotation={[-Math.PI / 2, 0, 0]} length={width * 0.78} opacity={0.34} />
    </group>
  );
}

function ProximityField({ theme }) {
  const pointer = usePointerField();
  const group = useRef(null);

  useFrame((_, delta) => {
    if (!group.current) return;
    const x = (pointer.current.x - 0.5) * 2;
    const y = (pointer.current.y - 0.5) * 2;
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, x * 1.4, 4.2, delta);
    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, y * 0.82, 4.2, delta);
    group.current.rotation.z += delta * 0.18;
  });

  return (
    <group ref={group} position={[0, 0, -2.2]}>
      <mesh>
        <ringGeometry args={[0.42, 0.46, 96]} />
        <meshBasicMaterial color={theme.primary || theme.candy?.[0]} transparent opacity={0.22} toneMapped={false} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <ringGeometry args={[0.62, 0.64, 96]} />
        <meshBasicMaterial color={theme.secondary || theme.candy?.[1]} transparent opacity={0.14} toneMapped={false} />
      </mesh>
    </group>
  );
}

function CandyGalleryWorld({ projects, activeTheme }) {
  const group = useRef(null);
  const pointer = usePointerField();
  const { size } = useThree();
  const { scroll } = useScrollbar();
  const width = Math.max(8.6, size.width * 0.011);
  const height = Math.max(5.4, size.height * 0.01);
  const portals = useMemo(() => Array.from({ length: 9 }, (_, index) => index), []);
  const candy = projects.flatMap((project) => [
    project.visual.palette.primary,
    project.visual.palette.secondary,
    project.visual.palette.tertiary,
  ]);

  useFrame((_, delta) => {
    if (!group.current) return;
    const nx = (pointer.current.x - 0.5) * 2;
    const ny = (pointer.current.y - 0.5) * 2;
    const progress = scroll.progress || 0;
    group.current.position.z = THREE.MathUtils.damp(group.current.position.z, progress * 1.45, 2.2, delta);
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, nx * 0.045, 2.4, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, ny * -0.026, 2.4, delta);
  });

  return (
    <>
      <color attach="background" args={[activeTheme.bg]} />
      <fog attach="fog" args={[activeTheme.bg, 9, 26]} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[2.8, 4.8, 5.2]} intensity={1.45} color="#fffdf3" />
      <pointLight position={[-3.2, 2.2, -3.2]} intensity={7} color={activeTheme.primary} />
      <pointLight position={[3.4, 1.8, -10]} intensity={5.8} color={activeTheme.secondary} />
      <group ref={group} position={[0, 0, -4]}>
        <mesh position={[0, -height * 0.45, -8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width * 1.45, 24]} />
          <meshStandardMaterial color="#fffdf3" roughness={0.74} metalness={0.02} />
        </mesh>
        <mesh position={[0, height * 0.41, -8]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width * 1.2, 24]} />
          <meshBasicMaterial color={activeTheme.tertiary} transparent opacity={0.075} toneMapped={false} />
        </mesh>
        <CandyRibbon color={activeTheme.primary} position={[0, -height * 0.34, -1.4]} rotation={[-Math.PI / 2, 0, 0]} length={width * 0.82} opacity={0.46} />
        <CandyRibbon color={activeTheme.secondary} position={[0, height * 0.3, -5.4]} length={width * 0.72} opacity={0.32} />
        <CandyRibbon color={activeTheme.tertiary} position={[0, height * 0.22, -10.6]} length={width * 0.64} opacity={0.28} />
        {portals.map((index) => (
          <ColorPortal
            key={index}
            index={index}
            width={width}
            height={height}
            color={candy[index % candy.length]}
            secondary={candy[(index + 5) % candy.length]}
          />
        ))}
        {projects.map((project, index) => (
          <mesh key={project.slug} position={[index % 2 ? width * 0.34 : -width * 0.34, -height * 0.22, project.visual.depth * 0.7]}>
            <boxGeometry args={[0.14, 0.14, 0.14]} />
            <meshStandardMaterial color={project.visual.palette.primary} emissive={project.visual.palette.primary} emissiveIntensity={0.18} roughness={0.42} />
          </mesh>
        ))}
      </group>
      <ProximityField theme={activeTheme} />
      <HandheldCameraRig intensity={1} />
    </>
  );
}

function useArtworkUniforms(project, texture) {
  return useMemo(() => {
    const palette = project.visual.palette;
    return {
      uTexture: { value: texture },
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uDeconstruct: { value: 1 },
      uSpread: { value: project.visual.deconstruct.spread },
      uDepth: { value: project.visual.deconstruct.depth },
      uPlaneAspect: { value: 1 },
      uImageAspect: { value: project.visual.imageAspect },
      uFocalPoint: { value: new THREE.Vector2(...project.visual.focalPoint) },
      uProximity: { value: new THREE.Vector2(0.5, 0.5) },
      uProximityStrength: { value: 0 },
      uPrimary: { value: new THREE.Color(palette.primary) },
      uSecondary: { value: new THREE.Color(palette.secondary) },
      uTertiary: { value: new THREE.Color(palette.tertiary) },
      uInk: { value: new THREE.Color(palette.ink) },
    };
  }, [project, texture]);
}

function DeconstructedArtwork({ project, scale, scrollState, index }) {
  const material = useRef(null);
  const frame = useRef(null);
  const texture = useLoader(THREE.TextureLoader, project.image);
  const pointer = usePointerField();
  const uniforms = useArtworkUniforms(project, texture);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.anisotropy = 8;
  }, [texture]);

  useFrame((state, delta) => {
    const reveal = THREE.MathUtils.clamp((scrollState.visibility + 0.12) * 0.9, 0, 1);
    const progress = THREE.MathUtils.clamp(scrollState.progress || reveal, 0, 1);
    const centerX = project.visual.side === 'left' ? 0.62 : 0.38;
    const proximityDistance = Math.hypot(pointer.current.x - centerX, pointer.current.y - 0.5);
    const proximity = THREE.MathUtils.clamp(1 - proximityDistance / project.visual.proximity.radius, 0, 1);

    if (material.current) {
      material.current.uniforms.uTime.value = state.clock.elapsedTime;
      material.current.uniforms.uPlaneAspect.value = Math.max(0.2, scale.x / Math.max(scale.y, 0.0001));
      material.current.uniforms.uReveal.value = THREE.MathUtils.damp(material.current.uniforms.uReveal.value, reveal, 4.8, delta);
      material.current.uniforms.uDeconstruct.value = THREE.MathUtils.damp(
        material.current.uniforms.uDeconstruct.value,
        1 - progress,
        4.2,
        delta,
      );
      material.current.uniforms.uProximity.value.lerp(new THREE.Vector2(pointer.current.x, pointer.current.y), 0.18);
      material.current.uniforms.uProximityStrength.value = THREE.MathUtils.damp(
        material.current.uniforms.uProximityStrength.value,
        proximity * project.visual.proximity.chroma,
        5.4,
        delta,
      );
    }

    if (frame.current) {
      const side = project.visual.side === 'left' ? -1 : 1;
      frame.current.rotation.y = THREE.MathUtils.damp(
        frame.current.rotation.y,
        side * -0.025 + (pointer.current.x - 0.5) * project.visual.proximity.tilt,
        3.8,
        delta,
      );
      frame.current.rotation.x = THREE.MathUtils.damp(
        frame.current.rotation.x,
        (pointer.current.y - 0.5) * -project.visual.proximity.tilt,
        3.8,
        delta,
      );
      frame.current.position.z = THREE.MathUtils.damp(
        frame.current.position.z,
        project.visual.proximity.lift * proximity + index * 0.014,
        4.4,
        delta,
      );
    }
  });

  return (
    <group ref={frame} scale={scale} renderOrder={20 + index}>
      <mesh position={[0.025, -0.025, -0.04]}>
        <planeGeometry args={[1.04, 1.04]} />
        <meshBasicMaterial color={project.visual.palette.ink} transparent opacity={0.18} />
      </mesh>
      <mesh>
        <planeGeometry args={[1, 1, project.visual.deconstruct.cols * 8, project.visual.deconstruct.rows * 8]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0, 0.024]}>
        <planeGeometry args={[1.025, 1.04]} />
        <meshBasicMaterial color={project.visual.palette.primary} transparent opacity={0.16} wireframe />
      </mesh>
    </group>
  );
}

function CodeArtifact({ project, scale, scrollState }) {
  const group = useRef(null);
  const pointer = usePointerField();
  const palette = project.visual.palette;
  const rings = useMemo(() => Array.from({ length: 4 }, (_, index) => index), []);

  useFrame((_, delta) => {
    const reveal = THREE.MathUtils.clamp((scrollState.visibility + 0.08) * 0.9, 0, 1);
    if (!group.current) return;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, (pointer.current.x - 0.5) * 0.22, 3.8, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, (pointer.current.y - 0.5) * -0.14, 3.8, delta);
    group.current.rotation.z += delta * (0.24 + reveal * 0.28);
  });

  return (
    <group ref={group} scale={scale} renderOrder={40}>
      <mesh>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial color={palette.bg} roughness={0.46} metalness={0.08} />
      </mesh>
      {rings.map((ring) => (
        <mesh key={ring} position={[0, 0, 0.05 + ring * 0.018]} rotation={[0.38 + ring * 0.14, 0.2, ring * 0.42]}>
          <torusGeometry args={[0.19 + ring * 0.055, 0.012, 18, 96]} />
          <meshBasicMaterial color={[palette.primary, palette.secondary, palette.tertiary, palette.glow][ring]} transparent opacity={0.88 - ring * 0.12} toneMapped={false} />
        </mesh>
      ))}
      {[-0.28, -0.18, -0.08, 0.08, 0.22, 0.32].map((y, index) => (
        <mesh key={y} position={[-0.02, y, 0.08]}>
          <boxGeometry args={[index % 2 ? 0.54 : 0.38, 0.01, 0.012]} />
          <meshBasicMaterial color={index % 2 ? palette.ink : palette.primary} transparent opacity={0.72} />
        </mesh>
      ))}
    </group>
  );
}

function ProjectArtwork({ project, scale, scrollState, index }) {
  if (project.codePlaceholder) {
    return <CodeArtifact project={project} scale={scale} scrollState={scrollState} />;
  }

  return <DeconstructedArtwork project={project} scale={scale} scrollState={scrollState} index={index} />;
}

export default function ScrollStage({ artRefs, profile, activeTheme }) {
  return (
    <div className="stage-canvas" aria-hidden="true">
      <GlobalCanvas
        scaleMultiplier={0.01}
        camera={{ fov: 42, near: 0.01, far: 62 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none', zIndex: 0 }}
      >
        <Suspense fallback={null}>
          <CandyGalleryWorld projects={profile.projects} activeTheme={activeTheme || profile.galleryTheme} />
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
