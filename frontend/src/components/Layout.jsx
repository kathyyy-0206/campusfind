import { Link } from 'react-router-dom'

function Layout({ children }) {
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand">
            <span className="brand-logo" aria-hidden="true">⌕</span>
            <span>
              <span className="brand-name">CampusFind</span>
              <span className="brand-sub">Partido State University</span>
            </span>
          </Link>
        </div>
      </header>
      {children}
    </>
  )
}

export default Layout