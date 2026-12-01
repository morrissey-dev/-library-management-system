import {
  createContext,
  useContext,
  useEffect,
  useReducer,
} from 'react'

export const ReadingListContext = createContext(null)

const STORAGE_KEY = 'library_reading_list'

function getInitialReadingList() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (!saved) return []

    const parsed = JSON.parse(saved)

    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.payload

      if (!book || book.id == null) return state

      const exists = state.some(
        item => String(item.id) === String(book.id),
      )

      return exists ? state : [...state, book]
    }

    case 'UPDATE_BOOK': {
      const updatedBook = action.payload

      if (!updatedBook || updatedBook.id == null) return state

      return state.map(book =>
        String(book.id) === String(updatedBook.id)
          ? { ...book, ...updatedBook }
          : book,
      )
    }

    case 'REMOVE_BOOK':
      return state.filter(
        book => String(book.id) !== String(action.payload),
      )

    case 'CLEAR_LIST':
      return []

    default:
      return state
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    getInitialReadingList,
  )

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(readingList),
    )
  }, [readingList])

  function addBook(book) {
    dispatch({ type: 'ADD_BOOK', payload: book })
  }

  function updateBook(book) {
    dispatch({ type: 'UPDATE_BOOK', payload: book })
  }

  function removeBook(bookId) {
    dispatch({ type: 'REMOVE_BOOK', payload: bookId })
  }

  function clearReadingList() {
    dispatch({ type: 'CLEAR_LIST' })
  }

  const isInReadingList = bookId =>
    readingList.some(
      book => String(book.id) === String(bookId),
    )

  return (
    <ReadingListContext.Provider
      value={{
        readingList,
        addBook,
        updateBook,
        removeBook,
        clearReadingList,
        isInReadingList,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  )
}

export function useReadingList() {
  const context = useContext(ReadingListContext)

  if (!context) {
    throw new Error(
      'useReadingList must be used inside ReadingListProvider',
    )
  }

  return context
}
