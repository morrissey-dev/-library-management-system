export function isBookInReadingList(readingList, bookId) {
  return readingList.some(
    book => String(book.id) === String(bookId),
  )
}

export function getReadingListCount(readingList) {
  return readingList.length
}

export function removeBookFromList(readingList, bookId) {
  return readingList.filter(
    book => String(book.id) !== String(bookId),
  )
}
