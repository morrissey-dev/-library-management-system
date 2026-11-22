
import fs from 'node:fs'
import path from 'node:path'

const books = [
  { id: 1, title: 'Things Fall Apart', author: 'Chinua Achebe' },
  { id: 2, title: 'The River Between', author: 'Ngugi wa Thiong’o' },
  { id: 3, title: 'Purple Hibiscus', author: 'Chimamanda Ngozi Adichie' },
  { id: 4, title: 'The Old Man and the Sea', author: 'Ernest Hemingway' },
  { id: 5, title: 'A Brief History of Time', author: 'Stephen Hawking' },
  { id: 6, title: 'The Selfish Gene', author: 'Richard Dawkins' },
  { id: 7, title: 'Cosmos', author: 'Carl Sagan' },
  { id: 8, title: 'The Origin of Species', author: 'Charles Darwin' },
  { id: 9, title: 'The Wretched of the Earth', author: 'Frantz Fanon' },
  { id: 10, title: 'Long Walk to Freedom', author: 'Nelson Mandela' },
]

const outputDir = path.join('public', 'images', 'books')

fs.mkdirSync(outputDir, { recursive: true })

for (const book of books) {
  try {
    const query = encodeURIComponent(
      `${book.title} ${book.author}`,
    )

    const response = await fetch(
      `https://openlibrary.org/search.json?q=${query}&limit=5`,
    )

    if (!response.ok) {
      console.log(`Could not search: ${book.title}`)
      continue
    }

    const data = await response.json()

    const result = data.docs.find(
      (item) => item.cover_i,
    )

    if (!result) {
      console.log(`No cover found: ${book.title}`)
      continue
    }

    const imageResponse = await fetch(
      `https://covers.openlibrary.org/b/id/${result.cover_i}-L.jpg`,
    )

    if (!imageResponse.ok) {
      console.log(`Could not download: ${book.title}`)
      continue
    }

    const image = Buffer.from(
      await imageResponse.arrayBuffer(),
    )

    if (image.length < 1000) {
      console.log(`Invalid image: ${book.title}`)
      continue
    }

    fs.writeFileSync(
      path.join(outputDir, `${book.id}.jpg`),
      image,
    )

    console.log(`Downloaded: ${book.title}`)
  } catch (error) {
    console.log(`Failed: ${book.title}`, error.message)
  }
}
