export default function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.22} color="#d5dbe6" />
      <directionalLight position={[3.2, 4.2, 4.6]} intensity={2.6} color="#f5f7fb" />
      <directionalLight position={[-4.2, 1.4, -2.2]} intensity={8} color="#3c7dff" />
      <directionalLight position={[3.6, -1.8, 2.4]} intensity={3.4} color="#8de7f6" />
      <spotLight
        position={[0.4, 3.4, 4.8]}
        angle={0.48}
        penumbra={0.85}
        intensity={18}
        color="#ffffff"
        distance={14}
      />
    </>
  )
}
