import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'

function ManageBorrowings() {
  const { logout } = useAuth()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('ALL')

  const loadRecords = useCallback(async () => {
    try {
      setLoading(true)
      const response = await api.get('/borrowings')
      setRecords(response.data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load borrowing records.')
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
      await loadRecords()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to return book.')
    }
  }

  const filteredRecords = records.filter((record) => (
    filter === 'ALL' || record.status === filter
  ))

  const activeCount = records.filter((r) => r.status === 'ACTIVE').length
  const returnedCount = records.filter((r) => r.status === 'RETURNED').length

  return (
    <main className="management-page">
      <header className="management-header">
        <div>
          <Link to="/librarian">← Librarian Dashboard</Link>
          <h1>Borrowing Management</h1>
          <p>Monitor borrowed and returned books.</p>
        </div>
        <button onClick={logout}>Sign Out</button>
      </header>

      <section className="statistics-grid">
        <article className="stat-card">
          <span>Total records</span>
          <strong>{records.length}</strong>
        </article>
        <article className="stat-card">
          <span>Currently borrowed</span>
          <strong>{activeCount}</strong>
        </article>
        <article className="stat-card">
          <span>Returned</span>
          <strong>{returnedCount}</strong>
        </article>
      </section>

      <section className="management-panel">
        <div className="management-toolbar">
          <h2>Borrowing Records</h2>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="ALL">All records</option>
            <option value="ACTIVE">Active</option>
            <option value="RETURNED">Returned</option>
          </select>
        </div>

        {error && <p className="auth-error" role="alert">{error}</p>}

        {loading ? (
          <p>Loading records...</p>
        ) : filteredRecords.length === 0 ? (
          <p>No borrowing records found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Patron</th>
                  <th>Email</th>
                  <th>Book</th>
                  <th>Borrowed</th>
                  <th>Due date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td>{record.user.name}</td>
                    <td>{record.user.email}</td>
                    <td>{record.book.title}</td>
                    <td>{new Date(record.borrowedAt).toLocaleDateString()}</td>
                    <td>{new Date(record.dueDate).toLocaleDateString()}</td>
                    <td>
                      <span className={`status-tag ${record.status.toLowerCase()}`}>
                        {record.status}
                      </span>
                    </td>
                    <td>
                      {record.status === 'ACTIVE' && (
                        <button onClick={() => returnBook(record)}>
                          Mark Returned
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

export default ManageBorrowings