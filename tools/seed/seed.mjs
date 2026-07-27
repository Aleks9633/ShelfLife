// Seeds ShelfLife with demo data by driving the real API - registers users,
// pulls real books from Open Library, rates/reviews, lists for trade, starts
// conversations, and builds a follow graph. Nothing here is hardcoded content;
// only which Open Library queries define each persona's taste.
//
// Requires the API running on http://localhost:5287. Re-running is mostly
// safe: users/books/ratings/follows are idempotent, but each run creates new
// listings, conversations, and messages.
//
// Usage: node tools/seed/seed.mjs

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const API = "http://localhost:5287/api";
const PASSWORD = "Password123!";
const cacheDir = path.join(path.dirname(fileURLToPath(import.meta.url)), ".cache");

const personas = [
    {
        email: "elena.voss@shelflife.dev",
        genre: "Classic Literature",
        queries: [
            "crime and punishment dostoevsky",
            "anna karenina tolstoy",
            "war and peace tolstoy"
        ]
    },
    {
        email: "marcus.reed@shelflife.dev",
        genre: "Fantasy",
        queries: [
            "the fellowship of the ring tolkien",
            "a game of thrones george martin",
            "the hobbit tolkien"
        ]
    },
    {
        email: "priya.malhotra@shelflife.dev",
        genre: "Science Fiction",
        queries: [
            "dune frank herbert",
            "foundation isaac asimov",
            "neuromancer william gibson"
        ]
    },
    {
        email: "jamie.okafor@shelflife.dev",
        genre: "Dystopian",
        queries: [
            "1984 george orwell",
            "brave new world aldous huxley",
            "fahrenheit 451 ray bradbury"
        ]
    },
    {
        email: "sofia.novak@shelflife.dev",
        genre: "Mystery & Thriller",
        queries: [
            "the hound of the baskervilles conan doyle",
            "gone girl gillian flynn",
            "the girl with the dragon tattoo stieg larsson"
        ]
    }
];

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom(array, count) {
    const shuffled = [...array].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
}

async function searchOpenLibrary(query) {
    await mkdir(cacheDir, { recursive: true });
    const cacheFile = path.join(cacheDir, encodeURIComponent(query) + ".json");

    try {
        return JSON.parse(await readFile(cacheFile, "utf-8"));
    } catch {
        // not cached yet
    }

    const url =
        `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}` +
        `&fields=title,author_name,isbn,cover_i,first_publish_year&limit=5`;

    const response = await fetch(url);
    const data = await response.json();
    const docs = data.docs || [];

    await writeFile(cacheFile, JSON.stringify(docs, null, 2));
    return docs;
}

function mapDocToBook(doc) {
    if (!doc.title || !doc.author_name?.length || !doc.isbn?.length) {
        return null;
    }

    return {
        title: doc.title,
        author: doc.author_name[0],
        isbn: doc.isbn[0],
        coverImageUrl: doc.cover_i
            ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
            : null,
        publishDate: doc.first_publish_year
            ? `${doc.first_publish_year}-01-01`
            : null
    };
}

async function registerOrGetUser(email) {
    const registerRes = await fetch(`${API}/Auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: PASSWORD })
    });

    if (registerRes.ok) {
        const data = await registerRes.json();
        return data.userId;
    }

    const searchRes = await fetch(`${API}/Users/search?query=${encodeURIComponent(email)}`);
    const matches = await searchRes.json();
    const match = matches.find((u) => u.userName.toLowerCase() === email.toLowerCase());

    if (!match) {
        throw new Error(`Could not register or find existing user for ${email}`);
    }

    return match.id;
}

async function addBookToShelf(userId, book, endpoint, genre) {
    const response = await fetch(`${API}/UserBooks/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            userId,
            isbn: book.isbn,
            title: book.title,
            author: book.author,
            coverImageUrl: book.coverImageUrl,
            genre,
            publishDate: book.publishDate
        })
    });

    if (!response.ok) {
        throw new Error(`Failed to add book "${book.title}" via ${endpoint}: ${response.status}`);
    }

    return response.json();
}

async function rateBook(userId, bookId, rating, reviewText) {
    await fetch(`${API}/UserBooks/rate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, bookId, rating, reviewText })
    });
}

async function getOwnedBooks(userId) {
    const response = await fetch(`${API}/UserBooks/owned/${userId}`);
    return response.json();
}

async function createTradeListing(userBookId, condition, desiredBookTitle) {
    const response = await fetch(`${API}/Listings/trade`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userBookId, condition, desiredBookTitle })
    });

    if (!response.ok) {
        throw new Error(`Failed to create listing: ${response.status}`);
    }

    return response.json();
}

async function startConversation(currentUserId, otherUserId) {
    const response = await fetch(`${API}/Conversations/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentUserId, otherUserId })
    });
    return response.json();
}

async function sendMessage(conversationId, senderId, content) {
    await fetch(`${API}/Messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, senderId, content })
    });
}

async function follow(followerId, followeeId) {
    await fetch(`${API}/Follows/follow`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ followerId, followeeId })
    });
}

async function main() {
    try {
        await fetch(`${API}/UserBooks`);
    } catch {
        throw new Error(`API not reachable at ${API}. Start ShelfLife.Server first.`);
    }

    console.log("Registering personas...");

    for (const persona of personas) {
        persona.userId = await registerOrGetUser(persona.email);
        console.log(`  ${persona.email} -> ${persona.userId}`);
    }

    console.log("\nFetching books from Open Library and populating shelves...");

    for (const persona of personas) {
        const seenIsbns = new Set();
        const candidates = [];

        for (const query of persona.queries) {
            const docs = await searchOpenLibrary(query);

            for (const doc of docs) {
                const book = mapDocToBook(doc);
                if (!book || seenIsbns.has(book.isbn)) continue;
                seenIsbns.add(book.isbn);
                candidates.push(book);
            }
        }

        persona.books = [];

        for (const [index, book] of candidates.entries()) {
            const asOwned = index < 3;

            const savedBook = await addBookToShelf(persona.userId, book, "read/external", persona.genre);

            if (asOwned) {
                await addBookToShelf(persona.userId, book, "owned/external", persona.genre);
            }

            persona.books.push({ ...book, bookId: savedBook.id, owned: asOwned });
        }

        const ownedCount = persona.books.filter((b) => b.owned).length;
        console.log(`  ${persona.email}: ${persona.books.length} books (${ownedCount} owned)`);
    }

    console.log("\nRating and reviewing books...");

    for (const persona of personas) {
        for (const book of persona.books) {
            if (Math.random() > 0.7) continue;

            const rating = randomInt(4, 5);
            const reviewText =
                Math.random() > 0.5
                    ? `One of my favorite ${persona.genre.toLowerCase()} reads - "${book.title}" delivers.`
                    : null;

            await rateBook(persona.userId, book.bookId, rating, reviewText);
        }
    }

    console.log("\nCreating trade listings...");

    const listings = [];

    for (const persona of personas) {
        const ownedBooks = await getOwnedBooks(persona.userId);
        const toList = pickRandom(ownedBooks, Math.min(2, ownedBooks.length));

        for (const ownedBook of toList) {
            const otherPersonas = personas.filter((p) => p.email !== persona.email);
            const wishFrom = otherPersonas[randomInt(0, otherPersonas.length - 1)];
            const desiredBook = wishFrom.books[randomInt(0, wishFrom.books.length - 1)];

            const condition = pickRandom(["Good", "Like New", "Used", "Acceptable"], 1)[0];
            const listing = await createTradeListing(ownedBook.userBookId, condition, desiredBook.title);

            listings.push({
                id: listing.id,
                bookTitle: ownedBook.title,
                ownerEmail: persona.email,
                ownerId: persona.userId
            });
        }
    }

    console.log(`  Created ${listings.length} listings`);

    console.log("\nStarting conversations around listings...");

    for (const listing of pickRandom(listings, Math.min(3, listings.length))) {
        const interested = personas.find((p) => p.email !== listing.ownerEmail);
        if (!interested) continue;

        const conversation = await startConversation(interested.userId, listing.ownerId);

        await sendMessage(
            conversation.id,
            interested.userId,
            `Hey! I saw your listing for "${listing.bookTitle}" - would you trade it for something from my shelf?`
        );

        await sendMessage(conversation.id, listing.ownerId, "Sure, what did you have in mind?");
    }

    console.log("\nBuilding follow graph...");

    for (const persona of personas) {
        const others = personas.filter((p) => p.email !== persona.email);

        for (const target of pickRandom(others, 2)) {
            await follow(persona.userId, target.userId);
        }
    }

    console.log("\nDone.");
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
