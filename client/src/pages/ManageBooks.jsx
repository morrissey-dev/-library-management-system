import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'

const emptyBook = {
  title: '',
  author: '',
  isbn: '',
  totalCopies: 1,
  genreId: '',
}

function ManageBooks() {
  const { logout } = useAuth()
  const [books, setBooks] = useState([])
  const [genres, setGenres] = useState([])
  const [form, setForm] = useState(emptyBook)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const [bookResponse, genreResponse] = await Promise.all([
        api.get('/books', { params: { limit: 100, search } }),
        api.get('/genres'),
      ])

      setBooks(bookResponse.data.data)
      setGenres(genreResponse.data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load library records.')
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    loadData()
  }, [loadData])

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  function startEdit(book) {
    setEditingId(book.id)
    setForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      totalCopies: book.totalCopies,
      genreId: String(book.genreId),
    })
    setMessage('')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetForm() {
    setEditingId(null)
    setForm(emptyBook)
  }

  async function handleSubmit(event) {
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
        await api.patch(`/books/${editingId}`, payload)
        setMessage('Book updated successfully.')
      } else {
        await api.post('/books', payload)
        setMessage('Book added successfully.')
      }

      resetForm()
      await loadData()
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to save book.',
      )
    }
  }

  async function deleteBook(book) {
    if (!window.confirm(`Delete "${book.title}"? This cannot be undone.`)) {
      return
    }

    try {
      await api.delete(`/books/${book.id}`)
      setMessage('Book deleted successfully.')
      setError('')
      await loadData()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete this book. Check whether it has borrowing records.',
      )
    }
  }

  return (
    <main className="management-page">
      <header className="management-header">
        <div>
          <Link to="/librarian">← Dashboard</Link>
          <h1>Book Management</h1>
          <p>Manage the library collection and available copies.</p>
        </div>
        <button onClick={logout}>Sign Out</button>
      </header>

      <section className="management-panel">
        <h2>{editingId ? 'Edit Book' : 'Add New Book'}</h2>

        <form className="management-form" onSubmit={handleSubmit}>
          <label>
            Book title
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Author
            <input
              name="author"
              value={form.author}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            ISBN
            <input
              name="isbn"
              value={form.isbn}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Total copies
            <input
              name="totalCopies"
              type="number"
              min="1"
              value={form.totalCopies}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Genre
            <select
              name="genreId"
              value={form.genreId}
              onChange={handleChange}
              required
            >
              <option value="">Select genre</option>
              {genres.map((genre) => (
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
              <button type="button" className="secondary-button" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="auth-error" role="alert">{error}</p>}

      <section className="management-panel">
        <div className="management-toolbar">
          <h2>Library Inventory ({books.length})</h2>
          <input
            placeholder="Search books..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading ? (
          <p>Loading inventory...</p>
        ) : books.length === 0 ? (
          <p>No books found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Author</th>
                  <th>Genre</th>
                  <th>Total copies</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book.id}>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.genre?.name}</td>
                    <td>{book.totalCopies}</td>
                    <td>
                      <div className="table-actions">
                        <button onClick={() => startEdit(book)}>Edit</button>
                        <button
                          className="danger-button"
                          onClick={() => deleteBook(book)}
                        >
                          Delete
                        </button>
                      </div>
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

export default ManageBooks