
import { useState } from 'react'
import { Link } from 'react-router-dom'

function BookCard({ book }) {
  const [imageError, setImageError] = useState(false)

  const coverImage = `/images/books/${book.id}.jpg`

  return (
    <article className="book-card">

      <div className="book-cover">
        {!imageError ? (
          <img
            className="book-cover-image"
            src={coverImage}
            alt={`Cover of ${book.title}`}
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="book-cover-placeholder">
            <span className="cover-kicker">
              LIBRARY COLLECTION
            </span>

            <div className="cover-decoration">
              BOOK
            </div>

            <h2>{book.title}</h2>

            <span className="cover-genre">
              {book.genre?.name || 'General'}
            </span>
          </div>
        )}
      </div>

      <div className="book-card-content">
        <h2>{book.title}</h2>

        <p>By {book.author}</p>

        {book.genre && (
          <span className="genre-tag">
            {book.genre.name}
          </span>
        )}

        <Link to={`/books/${book.id}`}>
          View Details
        </Link>
      </div>

    </article>
  )
}

export default BookCard
