import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'

function PatronDashboard() {
  const [borrowings, setBorrowings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const { user, logout } = useAuth()

  async function fetchBorrowings() {
    try {
      setLoading(true)
      const response = await api.get('/borrowings/my')
      setBorrowings(response.data)
      setError('')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load borrowing history.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBorrowings()
  }, [])

  async function returnBook(id) {
    try {
      await api.patch(`/borrowings/${id}/return`)
      setMessage('Book returned successfully.')
      await fetchBorrowings()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to return this book.'
      )
    }
  }

  const active = borrowings.filter(
    item => item.status === 'ACTIVE'
  )

  const returned = borrowings.filter(
    item => item.status === 'RETURNED'
  )

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-eyebrow">PATRON PORTAL</p>
          <h1>My Library Dashboard</h1>
          <p>Welcome, {user?.name || 'Reader'}.</p>
        </div>

        <div className="dashboard-actions">
          <Link to="/">Browse Catalog</Link>
          <button onClick={logout}>Sign Out</button>
        </div>
      </header>

      <section className="dashboard-stats">
        <article className="stat-card">
          <span>Active Borrowings</span>
          <strong>{active.length}</strong>
        </article>

        <article className="stat-card">
          <span>Returned Books</span>
          <strong>{returned.length}</strong>
        </article>

        <article className="stat-card">
          <span>Total Borrowing Records</span>
          <strong>{borrowings.length}</strong>
        </article>
      </section>

      {message && (
        <p className="success-message">{message}</p>
      )}

      {error && (
        <p className="error-message" role="alert">{error}</p>
      )}

      <section className="dashboard-section">
        <h2>My Borrowing History</h2>

        {loading ? (
          <p>Loading borrowing history...</p>
        ) : borrowings.length === 0 ? (
          <p>You have not borrowed any books yet.</p>
        ) : (
          <div className="dashboard-table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Borrowed</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {borrowings.map(item => (
                  <tr key={item.id}>
                    <td>
                      {item.book?.title}
                      <small>{item.book?.author}</small>
                    </td>

                    <td>
                      {new Date(item.borrowedAt).toLocaleDateString()}
                    </td>

                    <td>
                      {new Date(item.dueDate).toLocaleDateString()}
                    </td>

                    <td>
                      <span className={`status ${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                    </td>

                    <td>
                      {item.status === 'ACTIVE' ? (
                        <button onClick={() => returnBook(item.id)}>
                          Return Book
                        </button>
                      ) : (
                        item.returnedAt
                          ? new Date(item.returnedAt).toLocaleDateString()
                          : 'Returned'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

export default PatronDashboard
