const thirdParty = [
  {
    name: 'React',
    npm: 'react',
    version: '19.3.1',
    license: 'MIT',
    use: 'Application UI',
  },
  {
    name: 'React DOM',
    npm: 'react-dom',
    version: '19.3.1',
    license: 'MIT',
    use: 'Application UI',
  },
  {
    name: 'React Router',
    npm: 'react-router',
    version: '8.5.3',
    license: 'MIT',
    use: 'Client-side routing foundation for later pages',
  },
  {
    name: 'Vite',
    npm: 'vite',
    version: '8.3.8',
    license: 'MIT',
    use: 'Development server and production build',
  },
  {
    name: 'Three.js',
    npm: 'three',
    version: '0.169.0',
    license: 'MIT',
    use: 'Original liquid-metal ribbon sculpture. Pinned to the Three.js release ShaderGradient 2.4.20 was developed against.',
  },
  {
    name: 'React Three Fiber',
    npm: '@react-three/fiber',
    version: '9.8.2',
    license: 'MIT',
    repository: 'https://github.com/pmndrs/react-three-fiber',
    use: 'Declarative scene graph for the hero sculpture. v9 matches React 19. React 19.3 is inside the peer range >=19 <19.4.',
  },
  {
    name: 'ShaderGradient',
    npm: '@shadergradient/react',
    version: '2.4.20',
    license: 'MIT',
    repository: 'https://github.com/ruucm/shadergradient',
    use: 'Subtle full-hero atmospheric background on capable screens. lightType 3d is used so the scene does not download remote HDR files. camera-controls and three-stdlib are bundled inside this package and were not installed separately.',
  },
  {
    name: 'Motion',
    npm: 'motion',
    version: '14.14.0',
    license: 'MIT',
    use: 'Hero entrance animation, disabled when reduced motion is requested',
  },
  {
    name: 'Lucide',
    npm: 'lucide-react',
    version: '1.80.0',
    license: 'ISC',
    use: 'Menu, close, and external-link icons',
  },
  {
    name: 'Outfit',
    npm: '@fontsource/outfit',
    version: '5.3.0',
    license: 'MIT package, SIL Open Font License 1.1 for the Outfit typeface',
    use: 'Geometric sans used for the interface',
  },
]

export const referenceDecisions = [
  {
    repository: 'https://github.com/pmndrs/react-three-fiber',
    license: 'MIT',
    decision:
      'Used as the renderer for an original scene split into HeroScene, KineticSculpture, SceneLights, and StudioEnvironment.',
  },
  {
    repository: 'https://github.com/dashersw/liquid-glass-js',
    license: 'MIT',
    decision:
      'Studied for refraction, blur, and glass interaction. Not installed. The project is vanilla JavaScript, is not published as its own npm module, samples the page through html2canvas, exposes a global control object, and lists accessibility and performance as unfinished. A second WebGL context plus page snapshots would compete with the hero and distort navigation text. The floating navigation uses an original CSS glass treatment: backdrop blur, a specular rim, and restrained tint.',
  },
  {
    repository: 'https://github.com/ruucm/shadergradient',
    license: 'MIT',
    decision:
      'Used for one viewport-fixed atmospheric background behind the whole site, with dark blue and cyan stops, grain disabled, low speed, and pixel density 1. It is unmounted for reduced motion, narrow screens, save-data, and while the tab is hidden. A static field in the same colors remains.',
  },
  {
    repository: 'https://github.com/paper-design/liquid-logo',
    license: 'PolyForm Shield 1.0.0',
    decision:
      'Visual reference only. No source, shaders, assets, or implementation were copied or adapted. The license limits competing uses and does not grant a clean right to reuse the implementation. The hero sculpture is original ribbon geometry with Three.js MeshPhysicalMaterial.',
  },
]

export default thirdParty
