import { Link } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext.jsx'

function ReadingList() {
  const {
    readingList,
    removeBook,
    clearReadingList,
  } = useReadingList()

  return (
    <main className="home-page">
      <header>
        <h1>My Reading List</h1>
        <p>
          Books you have saved for your future reading.
        </p>
        <p>Total saved books: {readingList.length}</p>
      </header>

      {readingList.length === 0 ? (
        <section>
          <h2>Your reading list is empty.</h2>
          <p>Explore the library catalog and add books you want to read.</p>
          <Link to="/">Browse Books</Link>
        </section>
      ) : (
        <>
          <button
            type="button"
            onClick={clearReadingList}
          >
            Clear Reading List
          </button>

          <section className="book-grid">
            {readingList.map((book) => (
              <article className="book-card" key={book.id}>
                <div className="book-card-content">
                  <h2>{book.title}</h2>
                  <p>By {book.author}</p>

                  <p>
                    Genre: {book.genre?.name || 'General'}
                  </p>

                  <Link to={`/books/${book.id}`}>
                    View Details
                  </Link>

                  <button
                    type="button"
                    onClick={() => removeBook(book.id)}
                  >
                    Remove from Reading List
                  </button>
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </main>
  )
}

export default ReadingList
