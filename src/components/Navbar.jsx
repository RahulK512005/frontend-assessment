import { Link, useNavigate } from 'react-router-dom'
import Cookies from 'js-cookie'

export default function Navbar() {
  const navigate = useNavigate()

  function handleLogout() {
    Cookies.remove('jwt_token')
    navigate('/login')
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label="Go to dashboard home">
          Go Business
        </Link>

        <nav aria-label="Primary">
          <Link to="/" className="nav-home">
            Home
          </Link>
        </nav>

        <div className="header-actions">
          <a
            href="https://gobusiness.com"
            className="btn btn-primary btn-sm"
            target="_blank"
            rel="noreferrer"
          >
            Try for free
          </a>
          <button type="button" className="btn btn-outline-danger btn-sm" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </div>
    </header>
  )
}
