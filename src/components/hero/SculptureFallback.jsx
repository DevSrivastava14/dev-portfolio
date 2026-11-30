import { useId } from 'react'

const LOOP =
  'M 292.0 214.0 L 291.8 225.0 L 291.0 235.7 L 289.8 246.1 L 288.2 256.0 L 286.1 265.1 L 283.5 273.4 L 280.4 280.6 L 277.0 286.7 L 273.1 291.6 L 268.9 295.1 L 264.2 297.3 L 259.2 298.0 L 253.8 297.3 L 248.2 295.1 L 242.2 291.6 L 236.0 286.7 L 229.5 280.6 L 222.9 273.4 L 216.0 265.1 L 209.0 256.0 L 201.9 246.1 L 194.6 235.7 L 187.3 225.0 L 180.0 214.0 L 172.7 203.0 L 165.4 192.3 L 158.1 181.9 L 151.0 172.0 L 144.0 162.9 L 137.1 154.6 L 130.5 147.4 L 124.0 141.3 L 117.8 136.4 L 111.8 132.9 L 106.2 130.7 L 100.8 130.0 L 95.8 130.7 L 91.1 132.9 L 86.9 136.4 L 83.0 141.3 L 79.6 147.4 L 76.5 154.6 L 73.9 162.9 L 71.8 172.0 L 70.2 181.9 L 69.0 192.3 L 68.2 203.0 L 68.0 214.0 L 68.2 225.0 L 69.0 235.7 L 70.2 246.1 L 71.8 256.0 L 73.9 265.1 L 76.5 273.4 L 79.6 280.6 L 83.0 286.7 L 86.9 291.6 L 91.1 295.1 L 95.8 297.3 L 100.8 298.0 L 106.2 297.3 L 111.8 295.1 L 117.8 291.6 L 124.0 286.7 L 130.5 280.6 L 137.1 273.4 L 144.0 265.1 L 151.0 256.0 L 158.1 246.1 L 165.4 235.7 L 172.7 225.0 L 180.0 214.0 L 187.3 203.0 L 194.6 192.3 L 201.9 181.9 L 209.0 172.0 L 216.0 162.9 L 222.9 154.6 L 229.5 147.4 L 236.0 141.3 L 242.2 136.4 L 248.2 132.9 L 253.8 130.7 L 259.2 130.0 L 264.2 130.7 L 268.9 132.9 L 273.1 136.4 L 277.0 141.3 L 280.4 147.4 L 283.5 154.6 L 286.1 162.9 L 288.2 172.0 L 289.8 181.9 L 291.0 192.3 L 291.8 203.0 Z'

export default function SculptureFallback() {
  const id = useId().replace(/:/g, '')

  return (
    <svg className="sculpture-fallback" viewBox="0 0 360 420" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-metal`} x1="12%" y1="8%" x2="88%" y2="92%">
          <stop offset="0%" stopColor="#f7f9fc" />
          <stop offset="28%" stopColor="#c5ced8" />
          <stop offset="52%" stopColor="#8e9aab" />
          <stop offset="74%" stopColor="#f4f7fb" />
          <stop offset="100%" stopColor="#aeb8c6" />
        </linearGradient>
        <linearGradient id={`${id}-sheen`} x1="0%" y1="20%" x2="70%" y2="80%">
          <stop offset="0%" stopColor="#3c7dff" stopOpacity="0" />
          <stop offset="36%" stopColor="#8eb4ff" stopOpacity="0.42" />
          <stop offset="58%" stopColor="#79d7ea" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#79d7ea" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}-shadow`} x="-25%" y="-20%" width="150%" height="150%">
          <feDropShadow dx="0" dy="18" stdDeviation="12" floodColor="#000000" floodOpacity="0.38" />
        </filter>
      </defs>
      <ellipse cx="180" cy="338" rx="92" ry="12" fill="#000000" opacity="0.28" />
      <g filter={`url(#${id}-shadow)`}>
        <path d={LOOP} fill="none" stroke={`url(#${id}-metal)`} strokeWidth="28" />
        <path d={LOOP} fill="none" stroke={`url(#${id}-sheen)`} strokeWidth="28" />
      </g>
    </svg>
  )
}
