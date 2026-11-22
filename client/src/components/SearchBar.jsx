
import { useEffect, useState } from 'react'

function SearchBar({ onSearch }) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(query)
    }, 400)

    return () => {
      clearTimeout(timer)
    }
  }, [query, onSearch])

  return (
    <div className="search-bar">
      <label htmlFor="book-search">Search books</label>

      <input
        id="book-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by title or author..."
      />
    </div>
  )
}

export default SearchBar
