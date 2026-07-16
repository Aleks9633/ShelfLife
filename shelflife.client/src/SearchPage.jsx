import { useState } from "react";
import Container from "react-bootstrap/Container";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Card from "react-bootstrap/Card";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { useSearchParams } from "react-router-dom";

function SearchPage() {
    const [search, setSearch] = useState("");
    const [results, setResults] = useState([]);
    const [searchParams] = useSearchParams();
    const target = searchParams.get("target") || "read";

    async function handleSearch() {
        const response = await fetch(
            `https://openlibrary.org/search.json?q=${encodeURIComponent(search)}`
        );

        const data = await response.json();

        const books = data.docs.slice(0, 10).map((book) => ({
            key: book.key,
            title: book.title,
            author: book.author_name ? book.author_name[0] : "Unknown Author",
            isbn: book.isbn ? book.isbn[0] : null,
            coverImageUrl: book.cover_i
                ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
                : null
        }));

        setResults(books);
    }

    async function addBook(book) {
        const userId = localStorage.getItem("userId");

        if (!userId) {
            alert("You must be logged in.");
            return;
        }

        const endpoint =
            target === "owned"
                ? "http://localhost:5287/api/UserBooks/owned/external"
                : "http://localhost:5287/api/UserBooks/read/external";

        const response = await fetch(endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userId,
                isbn: book.isbn,
                title: book.title,
                author: book.author,
                coverImageUrl: book.coverImageUrl
            })
        });

        if (response.ok) {
            alert(
                target === "owned"
                    ? "Book added to Physical Collection."
                    : "Book added to Read list."
            );
        }
        else {
            alert("Failed to add book.");
        }
    }

    return (
        <Container fluid className="bg-dark text-light min-vh-100 p-4">
            <h1>Search Books</h1>

            <Form.Group className="mb-3">
                <Form.Label>Search by title, author, or ISBN</Form.Label>
                <Form.Control
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search books..."
                />
            </Form.Group>

            <Button onClick={handleSearch} className="mb-4">
                Search
            </Button>

            {results.map((book) => (
                <Card key={book.key} bg="secondary" text="light" className="mb-3">
                    <Card.Body>
                        <Row className="align-items-center">
                            <Col xs="auto">
                                <img
                                    src={book.coverImageUrl || "https://placehold.co/80x120?text=Book"}
                                    alt={book.title}
                                    style={{
                                        width: "80px",
                                        height: "120px",
                                        objectFit: "cover"
                                    }}
                                />
                            </Col>

                            <Col>
                                <h5>{book.title}</h5>
                                <p className="mb-1">{book.author}</p>
                                <p className="mb-0">ISBN: {book.isbn || "N/A"}</p>
                            </Col>

                            <Col xs="auto">
                                <Button
                                    variant="primary"
                                    onClick={() => addBook(book)}
                                >
                                    Add
                                </Button>
                            </Col>
                        </Row>
                    </Card.Body>
                </Card>
            ))}
        </Container>
    );
}

export default SearchPage;