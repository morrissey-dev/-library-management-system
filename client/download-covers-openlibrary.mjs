import fs from 'node:fs'
import path from 'node:path'

const books = [
  {
    id: 11,
    title: "A People's History of the United States",
    isbn: '9780060838652',
  },
  {
    id: 12,
    title: 'The Making of Modern Africa',
    isbn: null,
  },
  {
    id: 13,
    title: 'Clean Code',
    isbn: '9780132350884',
  },
  {
    id: 14,
    title: 'The Pragmatic Programmer',
    isbn: '9780135957059',
  },
  {
    id: 15,
    title: 'Introduction to Algorithms',
    isbn: '9780262046305',
  },
  {
    id: 16,
    title: 'Designing Data-Intensive Applications',
    isbn: '9781449373320',
  },
  {
    id: 18,
    title: 'The Alchemist',
    isbn: '9780062315007',
  },
]

const directory = 'public/images/books'

fs.mkdirSync(directory, { recursive: true })

for (const book of books) {
  const filename = path.join(directory, `${book.id}.jpg`)

  if (fs.existsSync(filename)) {
    console.log(`SKIPPED: ${book.id} - Already exists`)
    continue
  }

  if (!book.isbn) {
    console.log(`NEEDS MANUAL COVER: ${book.id} - ${book.title}`)
    continue
  }

  try {
    const url =
      `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg`

    const response = await fetch(url)

    if (!response.ok ||
        !response.headers.get('content-type')?.includes('image/')) {
      console.log(`COVER NOT FOUND: ${book.id} - ${book.title}`)
      continue
    }

    const buffer = Buffer.from(await response.arrayBuffer())

    if (buffer.length < 1000) {
      console.log(`INVALID IMAGE: ${book.id} - ${book.title}`)
      continue
    }

    fs.writeFileSync(filename, buffer)

    console.log(`DOWNLOADED: ${book.id} - ${book.title}`)
  } catch (error) {
    console.log(`ERROR: ${book.id} - ${error.message}`)
  }
}
