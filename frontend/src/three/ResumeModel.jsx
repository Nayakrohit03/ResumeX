import React, { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, RoundedBox } from '@react-three/drei'
import { CanvasBoundary } from '../components/CanvasBoundary'

function HolographicResume() {
  const groupRef = useRef()
  const scanBeamRef = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.6) * 0.28 + state.pointer.x * 0.25
      groupRef.current.rotation.x = Math.cos(t * 0.45) * 0.08 - state.pointer.y * 0.15
    }
    if (scanBeamRef.current) {
      scanBeamRef.current.position.y = Math.sin(t * 1.8) * 1.15
    }
  })

  return (
    <Float speed={2.2} rotationIntensity={0.25} floatIntensity={0.55}>
      <group ref={groupRef}>
        {/* Main glass resume sheet */}
        <RoundedBox args={[2.3, 3.0, 0.12]} radius={0.12} smoothness={4}>
          <meshStandardMaterial
            color="#0f172a"
            metalness={0.35}
            roughness={0.25}
            emissive="#1e293b"
            emissiveIntensity={0.4}
          />
        </RoundedBox>

        {/* Glowing cyan border frame */}
        <RoundedBox args={[2.38, 3.08, 0.06]} radius={0.14} smoothness={4} position={[0, 0, -0.04]}>
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={0.85}
            transparent
            opacity={0.35}
          />
        </RoundedBox>

        {/* Avatar / Header circle */}
        <mesh position={[-0.65, 1.05, 0.09]}>
          <cylinderGeometry args={[0.24, 0.24, 0.04, 24]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.1} />
        </mesh>

        {/* Header title bar */}
        <RoundedBox args={[1.05, 0.16, 0.04]} radius={0.04} position={[0.28, 1.12, 0.09]}>
          <meshStandardMaterial color="#e2e8f0" emissive="#38bdf8" emissiveIntensity={0.35} />
        </RoundedBox>
        <RoundedBox args={[0.8, 0.1, 0.04]} radius={0.03} position={[0.16, 0.9, 0.09]}>
          <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={0.6} />
        </RoundedBox>

        {/* Resume content lines */}
        {[0.45, 0.18, -0.09, -0.45, -0.72, -0.99].map((y, idx) => (
          <RoundedBox
            key={y}
            args={[idx % 2 === 0 ? 1.75 : 1.35, 0.1, 0.03]}
            radius={0.03}
            position={[idx % 2 === 0 ? 0 : -0.2, y, 0.08]}
          >
            <meshStandardMaterial
              color={idx === 0 || idx === 3 ? '#22d3ee' : '#64748b'}
              emissive={idx === 0 || idx === 3 ? '#22d3ee' : '#1e293b'}
              emissiveIntensity={idx === 0 || idx === 3 ? 0.6 : 0.2}
            />
          </RoundedBox>
        ))}

        {/* AI Scanner laser beam */}
        <mesh ref={scanBeamRef} position={[0, 0, 0.14]}>
          <boxGeometry args={[2.45, 0.045, 0.04]} />
          <meshStandardMaterial color="#34d399" emissive="#34d399" emissiveIntensity={1.8} />
        </mesh>

        {/* Floating AI skill satellites */}
        <mesh position={[1.55, 0.85, 0.35]}>
          <octahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={1.1} />
        </mesh>
        <mesh position={[-1.55, -0.6, 0.4]}>
          <icosahedronGeometry args={[0.18, 0]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.1} />
        </mesh>
        <mesh position={[1.35, -1.0, 0.25]}>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color="#34d399" emissive="#34d399" emissiveIntensity={1.2} />
        </mesh>
      </group>
    </Float>
  )
}

export function ResumeModel() {
  return (
    <div className="relative h-[340px] w-full sm:h-[400px]">
      <CanvasBoundary
        fallback={
          <div className="glass-card flex h-full items-center justify-center p-8 text-center">
            <div>
              <div className="mx-auto mb-3 h-16 w-12 rounded-lg border border-cyan-400/50 bg-cyan-500/10" />
              <p className="text-sm text-slate-400">Interactive 3D Resume Preview</p>
            </div>
          </div>
        }
      >
        <Canvas camera={{ position: [0, 0, 5.2], fov: 45 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
          <ambientLight intensity={0.75} />
          <pointLight position={[4, 4, 4]} intensity={2.2} color="#38bdf8" />
          <pointLight position={[-4, -3, 3]} intensity={1.8} color="#8b5cf6" />
          <HolographicResume />
        </Canvas>
      </CanvasBoundary>
    </div>
  )
}
