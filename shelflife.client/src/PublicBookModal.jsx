import Modal from "react-bootstrap/Modal";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Card from "react-bootstrap/Card";
import StarRating from "./StarRating";

function PublicBookModal({ show, onHide, title, books }) {
    return (
        <Modal show={show} onHide={onHide} size="lg" centered>
            <Modal.Header closeButton className="bg-dark text-light">
                <Modal.Title>{title}</Modal.Title>
            </Modal.Header>

            <Modal.Body className="bg-dark text-light">
                {books.length === 0 && <p>No books to show.</p>}

                {books.map((book) => (
                    <Card key={book.bookId} bg="secondary" text="light" className="mb-3">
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
                                    <p className="mb-1">Author: {book.author}</p>

                                    {book.rating ? (
                                        <StarRating value={book.rating} readOnly />
                                    ) : (
                                        <p className="mb-0 text-light-emphasis">No rating</p>
                                    )}

                                    {book.reviewText && (
                                        <p className="mb-0 mt-1 fst-italic">
                                            "{book.reviewText}"
                                        </p>
                                    )}
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
                ))}
            </Modal.Body>
        </Modal>
    );
}

export default PublicBookModal;
