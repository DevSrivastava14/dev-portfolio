import { ShaderGradient, ShaderGradientCanvas } from '@shadergradient/react'

export default function ShaderBackground() {
  return (
    <div className="shader-bg" aria-hidden="true">
      <ShaderGradientCanvas
        style={{ position: 'absolute', inset: 0 }}
        pixelDensity={1}
        fov={42}
        lazyLoad={false}
        pointerEvents="none"
        powerPreference="low-power"
      >
        <ShaderGradient
          control="props"
          animate="on"
          type="plane"
          shader="defaults"
          grain="off"
          lightType="3d"
          brightness={1.22}
          reflection={0.36}
          color1="#070b14"
          color2="#2d62e6"
          color3="#1a93a8"
          uSpeed={0.18}
          uAmplitude={0.92}
          uDensity={1.15}
          uFrequency={2.35}
          uStrength={2.05}
          cAzimuthAngle={198}
          cPolarAngle={108}
          cDistance={3.7}
          cameraZoom={1}
          positionX={0.35}
          positionY={0.05}
          rotationZ={10}
        />
      </ShaderGradientCanvas>
    </div>
  )
}
