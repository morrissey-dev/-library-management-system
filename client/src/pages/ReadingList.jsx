
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../api.js'

function ReadingList() {
  const { readingList, removeBook, clearReadingList } = useReadingList()
  const { user } = useAuth()

  const [requestingId, setRequestingId] = useState(null)
  const [requestedIds, setRequestedIds] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function requestBook(bookId) {
    try {
      setRequestingId(bookId)
      setMessage('')
      setError('')

      await api.post('/borrow-requests', { bookId: Number(bookId) })

      setRequestedIds(previous =>
        [...new Set([...previous, bookId])]
      )

      setMessage('Your borrowing request has been submitted.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to submit borrowing request.'
      )
    } finally {
      setRequestingId(null)
    }
  }

  return (
    <main className="page-container">
      <header className="page-header">
        <h1>My Reading List</h1>
        <p>Keep track of books you would like to read.</p>
        <p>Total saved books: {readingList.length}</p>
      </header>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      {readingList.length === 0 ? (
        <section className="empty-state">
          <h2>Your reading list is empty.</h2>
          <p>Explore the catalogue and save books for later.</p>
          <Link to="/">Browse Catalogue</Link>
        </section>
      ) : (
        <>
          <button
            type="button"
            className="danger-button"
            onClick={clearReadingList}
          >
            Clear Reading List
          </button>

          <section className="book-grid">
            {readingList.map(book => {
              const requested = requestedIds.includes(book.id)

              return (
                <article className="book-card" key={book.id}>
                  <div className="book-card-content">
                    <h2>{book.title}</h2>
                    <p>By {book.author}</p>
                    <p>Genre: {book.genre?.name || 'General'}</p>

                    <Link to={`/books/${book.id}`}>
                      View Details
                    </Link>

                    {user?.role === 'PATRON' && (
                      <button
                        type="button"
                        disabled={requestingId === book.id || requested}
                        onClick={() => requestBook(book.id)}
                      >
                        {requestingId === book.id
                          ? 'Submitting...'
                          : requested
                            ? 'Request Submitted'
                            : 'Request to Borrow'}
                      </button>
                    )}

                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => removeBook(book.id)}
                    >
                      Remove from List
                    </button>
                  </div>
                </article>
              )
            })}
          </section>
        </>
      )}

      {!user && (
        <p>
          <Link to="/login">Sign in</Link> as a patron to request books.
        </p>
      )}
    </main>
  )
}

export default ReadingList
