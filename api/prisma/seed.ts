import * as bcrypt from "bcrypt";
import { readFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client.js";
const connectionUrl = new URL(process.env.DATABASE_URL!);

// Prevent the URL's SSL setting from overriding the CA certificate below.
connectionUrl.searchParams.delete("sslmode");

const adapter = new PrismaPg({
  connectionString: connectionUrl.toString(),
  ssl: {
    ca: readFileSync(
      new URL("../certs/supabase-ca.crt", import.meta.url),
      "utf8",
    ),
    rejectUnauthorized: true,
  },
});


const prisma = new PrismaClient({ adapter });

async function main() {
    // Provision the first librarian account.
  const librarianName = process.env.LIBRARIAN_NAME;
  const librarianEmail = process.env.LIBRARIAN_EMAIL;
  const librarianPassword = process.env.LIBRARIAN_PASSWORD;

  if (!librarianName || !librarianEmail || !librarianPassword) {
    throw new Error("Librarian environment variables are missing.");
  }

  const existingLibrarian = await prisma.user.findUnique({
    where: { email: librarianEmail },
    select: {
      id: true,
      role: true,
    },
  });

  if (existingLibrarian) {
    if (existingLibrarian.role !== "LIBRARIAN") {
      throw new Error(
        "The configured librarian email belongs to a non-librarian account. Review it manually.",
      );
    }

    console.log("Librarian account already exists. Skipping creation.");
  } else {
    const passwordHash = await bcrypt.hash(librarianPassword, 10);

    await prisma.user.create({
      data: {
        name: librarianName,
        email: librarianEmail,
        passwordHash,
        role: "LIBRARIAN",
      },
    });

    console.log("First librarian account created successfully.");
  }
  // Create the four genres, or reuse them if they already exist.
  const genreNames = [
    "Fiction",
    "Science",
    "History",
    "Technology",
  ];

  const genreIds: Record<string, number> = {};

  for (const name of genreNames) {
    const genre = await prisma.genre.upsert({
      where: { name },
      update: {},
      create: { name },
    });

    genreIds[name] = genre.id;
  }

  // Avoid accidentally inserting duplicate books if the seed is rerun.
  const existingBooks = await prisma.book.count();

  if (existingBooks === 0) {
       const books = [
      { title: "Things Fall Apart", author: "Chinua Achebe", genre: "Fiction", isbn: "9780000000019" },
      { title: "The River Between", author: "Ngugi wa Thiong'o", genre: "Fiction", isbn: "9780000000026" },
      { title: "Purple Hibiscus", author: "Chimamanda Ngozi Adichie", genre: "Fiction", isbn: "9780000000033" },
      { title: "The Old Man and the Sea", author: "Ernest Hemingway", genre: "Fiction", isbn: "9780000000040" },

      { title: "A Brief History of Time", author: "Stephen Hawking", genre: "Science", isbn: "9780000000057" },
      { title: "The Selfish Gene", author: "Richard Dawkins", genre: "Science", isbn: "9780000000064" },
      { title: "Cosmos", author: "Carl Sagan", genre: "Science", isbn: "9780000000071" },
      { title: "The Origin of Species", author: "Charles Darwin", genre: "Science", isbn: "9780000000088" },

      { title: "The Wretched of the Earth", author: "Frantz Fanon", genre: "History", isbn: "9780000000095" },
      { title: "Long Walk to Freedom", author: "Nelson Mandela", genre: "History", isbn: "9780000000101" },
      { title: "A People's History of the United States", author: "Howard Zinn", genre: "History", isbn: "9780000000118" },
      { title: "The Making of Modern Africa", author: "Various Authors", genre: "History", isbn: "9780000000125" },

      { title: "Clean Code", author: "Robert C. Martin", genre: "Technology", isbn: "9780000000132" },
      { title: "The Pragmatic Programmer", author: "Andrew Hunt and David Thomas", genre: "Technology", isbn: "9780000000149" },
      { title: "Introduction to Algorithms", author: "Thomas H. Cormen", genre: "Technology", isbn: "9780000000156" },
      { title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", genre: "Technology", isbn: "9780000000163" },
    ];

    await prisma.book.createMany({
      data: books.map((book) => ({
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        totalCopies: 1,
        genreId: genreIds[book.genre],
      })),
    });
  } else {
    console.log("Books already exist. Skipping book creation.");
  }

  console.log("Seed completed successfully.");
  console.log(`Genres available: ${genreNames.length}`);
  console.log(`Books in database: ${await prisma.book.count()}`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
