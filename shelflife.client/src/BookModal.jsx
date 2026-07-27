import { useState } from "react";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Card from "react-bootstrap/Card";
import Form from "react-bootstrap/Form";
import { useNavigate } from "react-router-dom";
import StarRating from "./StarRating";

function BookModal({ show, onHide, title, books }) {
    const navigate = useNavigate();

    // Sparse - only holds books the user has actively edited this session.
    // Falls back to the book prop's own rating/reviewText otherwise.
    const [overrides, setOverrides] = useState({});

    function getRating(book) {
        const override = overrides[book.bookId];
        return override ? override.rating : book.rating;
    }

    function getReviewText(book) {
        const override = overrides[book.bookId];
        return override ? override.reviewText : (book.reviewText || "");
    }

    async function saveRating(bookId, rating, reviewText) {
        const userId = localStorage.getItem("userId");

        if (!userId) {
            return;
        }

        await fetch("http://localhost:5287/api/UserBooks/rate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ userId, bookId, rating, reviewText })
        });
    }

    function handleRatingChange(book, rating) {
        const reviewText = getReviewText(book);

        setOverrides((prev) => ({
            ...prev,
            [book.bookId]: { rating, reviewText }
        }));

        saveRating(book.bookId, rating, reviewText);
    }

    function handleReviewChange(book, reviewText) {
        setOverrides((prev) => ({
            ...prev,
            [book.bookId]: { rating: getRating(book), reviewText }
        }));
    }

    function handleReviewBlur(book) {
        saveRating(book.bookId, getRating(book), getReviewText(book));
    }

    return (
        <Modal
            show={show}
            onHide={onHide}
            size="lg"
            centered
        >
            <Modal.Header closeButton className="bg-dark text-light">
                <Modal.Title>{title}</Modal.Title>

                <Button
                    variant="primary"
                    className="ms-auto me-3"
                    onClick={() => navigate("/search")}
                >
                    Add
                </Button>
            </Modal.Header>

            <Modal.Body className="bg-dark text-light">
                {books.length === 0 && (
                    <p>No books yet.</p>
                )}

                {books.map((book) => (
                    <Card
                        key={book.bookId}
                        bg="secondary"
                        text="light"
                        className="mb-3"
                    >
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
                                    <p className="mb-1">
                                        Author: {book.author}
                                    </p>

                                    <StarRating
                                        value={getRating(book)}
                                        onChange={(rating) =>
                                            handleRatingChange(book, rating)
                                        }
                                    />

                                    <Form.Control
                                        as="textarea"
                                        rows={2}
                                        className="mt-2"
                                        placeholder="Write a review..."
                                        value={getReviewText(book)}
                                        onChange={(e) =>
                                            handleReviewChange(book, e.target.value)
                                        }
                                        onBlur={() => handleReviewBlur(book)}
                                    />
                                </Col>

                                <Col xs="auto">
                                    <Button variant="danger">
                                        Delete
                                    </Button>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
                ))}
            </Modal.Body>
        </Modal>
    );
}

export default BookModal;
