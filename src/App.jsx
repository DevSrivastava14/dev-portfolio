import { Route, Routes } from 'react-router'
import DocumentMeta from './components/DocumentMeta.jsx'
import Footer from './components/layout/Footer.jsx'
import Navbar from './components/layout/Navbar.jsx'
import SiteAtmosphere from './components/layout/SiteAtmosphere.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import ProjectDetail from './pages/ProjectDetail.jsx'

export default function App() {
  return (
    <div className="shell">
      <SiteAtmosphere />
      <DocumentMeta />
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects/:slug" element={<ProjectDetail />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  )
}
