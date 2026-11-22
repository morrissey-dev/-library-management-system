
import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import SearchBar from '../components/SearchBar.jsx'
import BookGrid from '../components/BookGrid.jsx'

function HomePage() {
  const [search, setSearch] = useState('')
  const [genreId, setGenreId] = useState('')
  const [genres, setGenres] = useState([])
  const [genreError, setGenreError] = useState('')

  const handleSearch = useCallback((query) => {
    setSearch(query)
  }, [])

  useEffect(() => {
    let isMounted = true

    async function fetchGenres() {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/genres`,
        )

        if (isMounted) {
          setGenres(response.data)
        }
      } catch {
        if (isMounted) {
          setGenreError('Unable to load genres.')
        }
      }
    }

    fetchGenres()

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <main className="home-page">
      <header>
        <h1>Library Catalog</h1>
        <p>Discover and explore books in our library.</p>
      </header>

      <div className="catalog-controls">
        <SearchBar onSearch={handleSearch} />

        <div className="genre-filter">
          <label htmlFor="genre-filter">Filter by genre</label>

          <select
            id="genre-filter"
            value={genreId}
            onChange={(event) => setGenreId(event.target.value)}
          >
            <option value="">All genres</option>

            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>

          {genreError && <p role="alert">{genreError}</p>}
        </div>
      </div>

      <BookGrid genreId={genreId} search={search} />
    </main>
  )
}

export default HomePage
