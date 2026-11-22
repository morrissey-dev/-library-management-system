import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'

function MyBorrowings() {
  const { logout } = useAuth()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadRecords = useCallback(async () => {
    try {
      setLoading(true)
      const response = await api.get('/borrowings/my')
      setRecords(response.data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load borrowing history.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRecords()
  }, [loadRecords])

  async function returnBook(record) {
    try {
      await api.patch(`/borrowings/${record.id}/return`)
      setMessage(`"${record.book.title}" returned successfully.`)
      setError('')
      await loadRecords()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to return book.')
    }
  }

  return (
    <main className="management-page">
      <header className="management-header">
        <div>
          <Link to="/dashboard">← My Dashboard</Link>
          <h1>My Borrowing History</h1>
        </div>
        <button onClick={logout}>Sign Out</button>
      </header>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="auth-error" role="alert">{error}</p>}

      <section className="management-panel">
        <h2>Your Borrowed Books</h2>

        {loading ? (
          <p>Loading borrowing history...</p>
        ) : records.length === 0 ? (
          <p>You have no borrowing records yet.</p>
        ) : (
          <div className="table-wrapper">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Borrowed</th>
                  <th>Due date</th>
                  <th>Returned</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td>{record.book.title}</td>
                    <td>{new Date(record.borrowedAt).toLocaleDateString()}</td>
                    <td>{new Date(record.dueDate).toLocaleDateString()}</td>
                    <td>
                      {record.returnedAt
                        ? new Date(record.returnedAt).toLocaleDateString()
                        : '—'}
                    </td>
                    <td>
                      <span className={`status-tag ${record.status.toLowerCase()}`}>
                        {record.status}
                      </span>
                    </td>
                    <td>
                      {record.status === 'ACTIVE' && (
                        <button onClick={() => returnBook(record)}>
                          Return Book
                        </button>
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

export default MyBorrowings