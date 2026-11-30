import { Link } from 'react-router'
import './NotFound.css'

export default function NotFound() {
  return (
    <main id="main" className="not-found">
      <p className="not-found__kicker">404</p>
      <h1>This page is not available.</h1>
      <Link to="/">Return home</Link>
    </main>
  )
}
