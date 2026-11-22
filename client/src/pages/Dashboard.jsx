import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function Dashboard() {
  const { user, logout } = useAuth()

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>My Library</h1>
          <p>Welcome, {user?.name}</p>
        </div>
        <button onClick={logout}>Sign Out</button>
      </header>

      <section className="dashboard-content">
        <h2>Your Library Account</h2>
        <p>Manage your reading and borrowing activities here.</p>

        <div className="dashboard-links">
          <Link to="/">Browse Book Catalog</Link>
          <Link to="/my-borrowings">My Borrowing History</Link>
        </div>
      </section>
    </main>
  )
}

export default Dashboard
