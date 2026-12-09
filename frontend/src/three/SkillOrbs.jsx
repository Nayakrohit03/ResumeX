import React, { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Html } from '@react-three/drei'
import { CanvasBoundary } from '../components/CanvasBoundary'

const PALETTE = ['#38bdf8', '#8b5cf6', '#22d3ee', '#34d399', '#60a5fa', '#a78bfa']

function SkillOrbNode({ skill, position, color, index, onSelect }) {
  const meshRef = useRef()
  const [hovered, setHovered] = useState(false)

  useFrame((state) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime
    meshRef.current.rotation.y = t * 0.4 + index
    const targetScale = hovered ? 1.28 : 1.0
    meshRef.current.scale.lerp({ x: targetScale, y: targetScale, z: targetScale }, 0.12)
  })

  return (
    <Float speed={1.8 + (index % 3) * 0.4} rotationIntensity={0.4} floatIntensity={0.6} position={position}>
      <group>
        <mesh
          ref={meshRef}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
          onClick={() => onSelect?.(skill)}
        >
          <icosahedronGeometry args={[0.38, 1]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={hovered ? 1.2 : 0.45}
            roughness={0.25}
            metalness={0.55}
            wireframe={hovered}
          />
        </mesh>
        <Html center distanceFactor={8} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-full border border-white/20 bg-slate-950/85 px-2.5 py-0.5 text-[11px] font-medium text-white shadow-lg backdrop-blur">
            {skill}
          </div>
        </Html>
      </group>
    </Float>
  )
}

function OrbsScene({ skills, onSelect }) {
  const groupRef = useRef()
  const visible = skills.slice(0, 10)

  const positions = useMemo(() => {
    return visible.map((_, idx) => {
      const angle = (idx / Math.max(visible.length, 1)) * Math.PI * 2
      const radius = idx % 2 === 0 ? 2.1 : 1.25
      const y = ((idx % 3) - 1) * 0.85
      return [Math.cos(angle) * radius, y, Math.sin(angle) * radius * 0.55]
    })
  }, [visible])

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.12
    }
  })

  return (
    <group ref={groupRef}>
      {visible.map((skill, idx) => (
        <SkillOrbNode
          key={skill}
          skill={skill}
          position={positions[idx]}
          color={PALETTE[idx % PALETTE.length]}
          index={idx}
          onSelect={onSelect}
        />
      ))}
    </group>
  )
}

export function SkillOrbs({ skills = [], onSelect }) {
  if (!skills.length) return null

  return (
    <div className="h-[260px] w-full overflow-hidden rounded-xl border border-slate-200/60 bg-slate-950/40 dark:border-white/10">
      <CanvasBoundary>
        <Canvas camera={{ position: [0, 0, 5.5], fov: 48 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
          <ambientLight intensity={0.75} />
          <pointLight position={[4, 4, 5]} intensity={2} color="#38bdf8" />
          <pointLight position={[-4, -3, 3]} intensity={1.5} color="#8b5cf6" />
          <OrbsScene skills={skills} onSelect={onSelect} />
        </Canvas>
      </CanvasBoundary>
    </div>
  )
}
