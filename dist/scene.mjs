import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace } from 'three';

const h = React.createElement;

function LetterTile({ letter, tint, position, tilt, phase, still }) {
  const mesh = useRef(null);
  const texture = useMemo(() => {
    const surface = document.createElement('canvas');
    surface.width = surface.height = 256;
    const paint = surface.getContext('2d');
    paint.fillStyle = '#181329';
    paint.font = '900 158px system-ui';
    paint.textAlign = 'center';
    paint.textBaseline = 'middle';
    paint.fillText(letter, 128, 138);
    const result = new CanvasTexture(surface);
    result.colorSpace = SRGBColorSpace;
    return result;
  }, [letter]);
  useEffect(() => () => texture.dispose(), [texture]);

  useFrame(({ clock, pointer }) => {
    if (still || !mesh.current) return;
    const time = clock.elapsedTime;
    mesh.current.position.y = position[1] + Math.sin(time * 1.4 + phase) * 0.15;
    mesh.current.rotation.x = tilt[0] - pointer.y * 0.19;
    mesh.current.rotation.y = tilt[1] + pointer.x * 0.3 + Math.sin(time + phase) * 0.11;
  });

  return h('group', { ref: mesh, position, rotation: tilt },
    h('mesh', null,
      h('boxGeometry', { args: [1.35, 1.35, 0.28] }),
      h('meshStandardMaterial', { color: tint, roughness: 0.3, metalness: 0.16 })),
    h('mesh', { position: [0, 0, 0.144] },
      h('planeGeometry', { args: [1.12, 1.12] }),
      h('meshBasicMaterial', { map: texture, transparent: true, depthWrite: false })));
}

class SceneBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export function SpellingScene() {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return h(SceneBoundary, null, h(Canvas, {
    camera: { position: [0, 0, 6.7], fov: 36 },
    dpr: [1, 1.5], frameloop: still ? 'demand' : 'always',
    gl: { alpha: true, antialias: true }
  },
  h('ambientLight', { intensity: 1.7 }),
  h('directionalLight', { position: [3, 5, 6], intensity: 2.4, color: '#fbf2ff' }),
  h('directionalLight', { position: [-4, -2, 2], intensity: 1.4, color: '#af84ff' }),
  h('mesh', { rotation: [0.83, -0.22, -0.3], position: [0, 0, -0.7] },
    h('torusGeometry', { args: [1.84, 0.013, 8, 96] }),
    h('meshBasicMaterial', { color: '#a58fea', transparent: true, opacity: 0.65 })),
  h(LetterTile, { letter: 'A', tint: '#d8ff81', position: [-0.66, 0.34, 0], tilt: [0.16, -0.34, 0.27], phase: 0, still }),
  h(LetterTile, { letter: '✓', tint: '#bda2ff', position: [0.7, -0.42, 0.43], tilt: [-0.08, 0.32, -0.29], phase: 2, still }),
  ...[[-1.48, -0.86, 0.4], [1.27, 1.0, -0.3], [0.1, 1.34, -0.5]].map((position, index) =>
    h('mesh', { key: index, position },
      h('octahedronGeometry', { args: [index === 0 ? 0.13 : 0.085] }),
      h('meshStandardMaterial', { color: index === 1 ? '#dbff88' : '#cbb4ff', metalness: 0.2 })))));
}
