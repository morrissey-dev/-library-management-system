import { Link } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext.jsx'

function ReadingListPage() {
  const { readingList, removeBook, clearReadingList } = useReadingList()

  return (
    <main className="page-container">
      <h1>My Reading List</h1>

      {readingList.length === 0 ? (
        <p>Your reading list is empty. Browse the catalogue to add books.</p>
      ) : (
        <>
          <button onClick={clearReadingList}>
            Clear Reading List
          </button>

          <div className="book-grid">
            {readingList.map((book) => (
              <article key={book.id} className="book-card">
                <h3>{book.title}</h3>
                <p>Author: {book.author}</p>

                <Link to={`/books/${book.id}`}>
                  View Details
                </Link>

                <button onClick={() => removeBook(book.id)}>
                  Remove
                </button>
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  )
}

export default ReadingListPage
