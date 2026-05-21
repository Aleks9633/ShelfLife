import { useState } from "react";

function BookSearch() {
    const [query, setQuery] = useState("");
    const [books, setBooks] = useState([]);

    async function searchBooks() {
        const response = await fetch(
            `https://localhost:7068/api/books/search?query=${encodeURIComponent(query)}`
        );

        const data = await response.json();
        console.log(data.docs);
        setBooks(data.docs ?? []);
    }

    return (
        <div>
            <h2>Search Books</h2>

            <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, author, or ISBN"
            />

            <button onClick={searchBooks}>Search</button>

            <div>
                {books.map((book) => (
                    <div
                        key={book.key}
                        style={{
                            border: "1px solid white",
                            margin: "1rem",
                            padding: "1rem"
                        }}
                    >
                        <h3>{book.title}</h3>
                        <p>
                            {book.author_name?.join(", ")}
                        </p>

                        <p>
                            First Published: {book.first_publish_year}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default BookSearch;