import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL

function LibrarianDashboard() {
  const navigate = useNavigate()
  const token = localStorage.getItem('access_token')
  const headers = { Authorization: `Bearer ${token}` }

  const [books, setBooks] = useState([])
  const [genres, setGenres] = useState([])
  const [borrowings, setBorrowings] = useState([])
  const [form, setForm] = useState({
    title: '',
    author: '',
    isbn: '',
    totalCopies: 1,
    genreId: '',
  })
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function loadDashboard() {
    try {
      setLoading(true)
      setError('')

      const [bookResponse, genreResponse, borrowingResponse] =
        await Promise.all([
          axios.get(`${API}/books?limit=100`),
          axios.get(`${API}/genres`),
          axios.get(`${API}/borrowings`, { headers }),
        ])

      setBooks(bookResponse.data.data)
      setGenres(genreResponse.data)
      setBorrowings(borrowingResponse.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load dashboard.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  function updateField(event) {
    setForm(previous => ({
      ...previous,
      [event.target.name]: event.target.value,
    }))
  }

  function resetForm() {
    setForm({
      title: '',
      author: '',
      isbn: '',
      totalCopies: 1,
      genreId: '',
    })
    setEditingId(null)
  }

  async function saveBook(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    const payload = {
      ...form,
      totalCopies: Number(form.totalCopies),
      genreId: Number(form.genreId),
    }

    try {
      if (editingId) {
        await axios.patch(`${API}/books/${editingId}`, payload, { headers })
        setMessage('Book updated successfully.')
      } else {
        await axios.post(`${API}/books`, payload, { headers })
        setMessage('Book added successfully.')
      }

      resetForm()
      await loadDashboard()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save book.')
    }
  }

  function editBook(book) {
    setEditingId(book.id)
    setForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      totalCopies: book.totalCopies,
      genreId: String(book.genreId),
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function deleteBook(id) {
    if (!window.confirm('Are you sure you want to delete this book?')) return

    try {
      await axios.delete(`${API}/books/${id}`, { headers })
      setMessage('Book deleted successfully.')
      await loadDashboard()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete book.')
    }
  }

  async function returnBook(id) {
    try {
      await axios.patch(`${API}/borrowings/${id}/return`, {}, { headers })
      setMessage('Book return processed successfully.')
      await loadDashboard()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to process return.')
    }
  }

  function logout() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const activeBorrowings = borrowings.filter(
    item => item.status === 'ACTIVE',
  )

  const borrowedCopies = activeBorrowings.length

  const totalCopies = books.reduce(
    (total, book) => total + book.totalCopies,
    0,
  )

  const availableCopies = Math.max(0, totalCopies - borrowedCopies)

  if (loading) return <main className="dashboard-page"><p>Loading dashboard...</p></main>

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-eyebrow">LIBRARIAN PORTAL</p>
          <h1>Library Administration</h1>
          <p>Manage inventory and borrowing activities.</p>
        </div>

        <div className="dashboard-actions">
          <Link to="/">View Catalog</Link>
          <button onClick={logout}>Sign Out</button>
        </div>
      </header>

      {error && <p className="error-message" role="alert">{error}</p>}
      {message && <p className="success-message">{message}</p>}

      <section className="dashboard-stats">
        <article className="stat-card">
          <span>Book Titles</span>
          <strong>{books.length}</strong>
        </article>
        <article className="stat-card">
          <span>Total Copies</span>
          <strong>{totalCopies}</strong>
        </article>
        <article className="stat-card">
          <span>Available Copies</span>
          <strong>{availableCopies}</strong>
        </article>
        <article className="stat-card">
          <span>Currently Borrowed</span>
          <strong>{borrowedCopies}</strong>
        </article>
      </section>

      <section className="dashboard-section">
        <h2>{editingId ? 'Edit Book' : 'Add New Book'}</h2>

        <form className="book-management-form" onSubmit={saveBook}>
          <label>
            Book Title
            <input name="title" value={form.title} onChange={updateField} required />
          </label>

          <label>
            Author
            <input name="author" value={form.author} onChange={updateField} required />
          </label>

          <label>
            ISBN
            <input name="isbn" value={form.isbn} onChange={updateField} required />
          </label>

          <label>
            Total Copies
            <input
              type="number"
              name="totalCopies"
              min="1"
              value={form.totalCopies}
              onChange={updateField}
              required
            />
          </label>

          <label>
            Genre
            <select name="genreId" value={form.genreId} onChange={updateField} required>
              <option value="">Select genre</option>
              {genres.map(genre => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>
          </label>

          <div className="form-actions">
            <button type="submit">
              {editingId ? 'Save Changes' : 'Add Book'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="dashboard-section">
        <h2>Book Inventory</h2>

        <div className="dashboard-table-wrapper">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Genre</th>
                <th>Total Copies</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map(book => (
                <tr key={book.id}>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.genre?.name}</td>
                  <td>{book.totalCopies}</td>
                  <td>
                    <button onClick={() => editBook(book)}>Edit</button>
                    {' '}
                    <button className="danger-button" onClick={() => deleteBook(book.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="dashboard-section">
        <h2>Borrowing Management</h2>

        <div className="dashboard-table-wrapper">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Patron</th>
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
                    {item.user?.name}
                    <small>{item.user?.email}</small>
                  </td>
                  <td>{item.book?.title}</td>
                  <td>{new Date(item.borrowedAt).toLocaleDateString()}</td>
                  <td>{new Date(item.dueDate).toLocaleDateString()}</td>
                  <td>{item.status}</td>
                  <td>
                    {item.status === 'ACTIVE' ? (
                      <button onClick={() => returnBook(item.id)}>
                        Process Return
                      </button>
                    ) : 'Returned'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}

export default LibrarianDashboard
