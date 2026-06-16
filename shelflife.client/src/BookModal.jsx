import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Card from "react-bootstrap/Card";
import { useNavigate } from "react-router-dom";

function BookModal({ show, onHide, title, books }) {
    const navigate = useNavigate();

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
                        key={book.id}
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
                                    <p className="mb-0">
                                        Rating: {book.rating || "No rating"}
                                    </p>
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