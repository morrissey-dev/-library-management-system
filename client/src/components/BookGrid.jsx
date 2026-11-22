
import { useEffect, useState } from 'react'
import axios from 'axios'
import BookCard from './BookCard.jsx'

function BookGrid({ genreId, search }) {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function fetchBooks() {
      try {
        setLoading(true)
        setError('')

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/books`,
          {
            params: {
              genreId: genreId || undefined,
              search: search || undefined,
              limit:100,
            },
          },
        )

        if (isMounted) {
          setBooks(response.data.data)
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            'Unable to load books. Please try again.',
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchBooks()

    return () => {
      isMounted = false
    }
  }, [genreId, search])

  if (loading) {
    return <p>Loading books...</p>
  }

  if (error) {
    return <p role="alert">{error}</p>
  }

  if (books.length === 0) {
    return <p>No books found.</p>
  }

  return (
    <section className="book-grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </section>
  )
}

export default BookGrid
