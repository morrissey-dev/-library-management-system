
import { Link } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext.jsx'

function Navbar() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const { readingList } = useReadingList()

  return (
    <nav className="main-navigation">
      <Link to="/" className="nav-brand">
        Library Management System
      </Link>

      <div>
        <Link to="/">Catalog</Link>

        <Link to="/reading-list">
          Reading List ({readingList.length})
        </Link>

        {user ? (
          <Link to={user.role === 'LIBRARIAN' ? '/librarian' : '/dashboard'}>
            Dashboard
          </Link>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar
