import React, { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CanvasBoundary } from '../components/CanvasBoundary'

function StarField({ count = 320, isDark }) {
  const pointsRef = useRef()

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const palette = isDark
      ? [new THREE.Color('#38bdf8'), new THREE.Color('#8b5cf6'), new THREE.Color('#22d3ee')]
      : [new THREE.Color('#0284c7'), new THREE.Color('#7c3aed'), new THREE.Color('#2563eb')]

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 24
      pos[i * 3 + 1] = (Math.random() - 0.5) * 16
      pos[i * 3 + 2] = (Math.random() - 0.5) * 12

      const c = palette[i % palette.length]
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    return { positions: pos, colors: col }
  }, [count, isDark])

  useFrame((state) => {
    if (!pointsRef.current) return
    pointsRef.current.rotation.y = state.clock.elapsedTime * 0.022
    pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.03) * 0.05
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={isDark ? 0.065 : 0.055}
        vertexColors
        transparent
        opacity={isDark ? 0.65 : 0.35}
        sizeAttenuation
      />
    </points>
  )
}

export function ParticleBackground({ isDark = true }) {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className={`absolute inset-0 ${
          isDark
            ? 'bg-[radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.14),transparent_45%),radial-gradient(ellipse_at_bottom_left,rgba(139,92,246,0.15),transparent_50%)]'
            : 'bg-[radial-gradient(ellipse_at_top_right,rgba(14,165,233,0.12),transparent_45%),radial-gradient(ellipse_at_bottom_left,rgba(124,58,237,0.10),transparent_50%)]'
        }`}
      />
      <CanvasBoundary>
        <Canvas camera={{ position: [0, 0, 7], fov: 55 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: false }}>
          <StarField isDark={isDark} />
        </Canvas>
      </CanvasBoundary>
    </div>
  )
}
