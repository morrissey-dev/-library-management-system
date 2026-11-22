import fs from 'node:fs'
import path from 'node:path'

const books = [
  { id: 11, title: "A People's History of the United States", author: "Howard Zinn" },
  { id: 12, title: "The Making of Modern Africa", author: "Various Authors" },
  { id: 13, title: "Clean Code", author: "Robert C. Martin" },
  { id: 14, title: "The Pragmatic Programmer", author: "Andrew Hunt and David Thomas" },
  { id: 15, title: "Introduction to Algorithms", author: "Thomas H. Cormen" },
  { id: 16, title: "Designing Data-Intensive Applications", author: "Martin Kleppmann" },
  { id: 18, title: "The Alchemist", author: "Paulo Coelho" },
]

const directory = 'public/images/books'

fs.mkdirSync(directory, { recursive: true })

for (const book of books) {
  try {
    const query = encodeURIComponent(
      `intitle:${book.title} inauthor:${book.author}`
    )

    const response = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=${query}&maxResults=5`
    )

    if (!response.ok) {
      console.log(`FAILED SEARCH: ${book.title}`)
      continue
    }

    const data = await response.json()

    const volume = data.items?.find(
      item => item.volumeInfo?.imageLinks?.thumbnail
    )

    if (!volume) {
      console.log(`NO COVER FOUND: ${book.title}`)
      continue
    }

    let imageUrl = volume.volumeInfo.imageLinks.thumbnail
      .replace('http://', 'https://')

    imageUrl = imageUrl.replace('&edge=curl', '')

    const imageResponse = await fetch(imageUrl)

    if (!imageResponse.ok) {
      console.log(`DOWNLOAD FAILED: ${book.title}`)
      continue
    }

    const imageBuffer = Buffer.from(
      await imageResponse.arrayBuffer()
    )

    const filename = path.join(directory, `${book.id}.jpg`)

    fs.writeFileSync(filename, imageBuffer)

    console.log(`DOWNLOADED: ${book.id} - ${book.title}`)
  } catch (error) {
    console.log(`ERROR: ${book.title} - ${error.message}`)
  }
}
