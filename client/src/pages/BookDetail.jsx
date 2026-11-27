import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useParams } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext.jsx'

function BookDetail() {
  const { id } = useParams()

  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [imageError, setImageError] = useState(false)

  const { addBook, readingList } = useReadingList()

  useEffect(() => {
    let isMounted = true

    async function fetchBook() {
      try {
        setLoading(true)
        setError('')
        setImageError(false)

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/books/${id}`,
        )

        if (isMounted) {
          setBook(response.data)
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            'Unable to load book details.',
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchBook()

    return () => {
      isMounted = false
    }
  }, [id])

  if (loading) {
    return (
      <main className="detail-status">
        <p>Loading book details...</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="detail-status">
        <p role="alert">{error}</p>
        <Link to="/">Back to catalog</Link>
      </main>
    )
  }

  if (!book) {
    return (
      <main className="detail-status">
        <p>Book not found.</p>
        <Link to="/">Back to catalog</Link>
      </main>
    )
  }

  const isInReadingList = readingList.some(
    (item) => String(item.id) === String(book.id)
  )

  return (
    <main className="book-detail-page">
      <Link className="back-link" to="/">
        ← Back to catalog
      </Link>

      <section className="book-detail-layout">
        <div className="detail-cover">
          {!imageError ? (
            <img
              src={`/images/books/${book.id}.jpg`}
              alt={`Cover of ${book.title}`}
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="detail-cover-placeholder">
              <span>LIBRARY COLLECTION</span>
              <h2>{book.title}</h2>
              <p>{book.genre?.name || 'General'}</p>
            </div>
          )}
        </div>

        <div className="detail-information">
          <span className="detail-category">
            {book.genre?.name || 'General'}
          </span>

          <h1>{book.title}</h1>

          <p className="detail-author">
            Written by <strong>{book.author}</strong>
          </p>

          <div className="detail-divider"></div>

          <h2>Book Information</h2>

          <div className="detail-metadata">
            <div>
              <span>Title</span>
              <strong>{book.title}</strong>
            </div>

            <div>
              <span>Author</span>
              <strong>{book.author}</strong>
            </div>

            <div>
              <span>ISBN</span>
              <strong>{book.isbn}</strong>
            </div>

            <div>
              <span>Genre</span>
              <strong>
                {book.genre?.name || 'Not specified'}
              </strong>
            </div>

            <div>
              <span>Total Copies</span>
              <strong>{book.totalCopies}</strong>
            </div>
          </div>

          <button
            type="button"
            onClick={() => addBook(book)}
            disabled={isInReadingList}
          >
            {isInReadingList ? 'Already Added' : 'Add to Reading List'}
          </button>

          <Link className="detail-back-button" to="/">
            Explore More Books
          </Link>
        </div>
      </section>
    </main>
  )
}

export default BookDetail
