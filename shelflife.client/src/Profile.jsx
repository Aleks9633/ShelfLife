import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import BookModal from "./BookModal";

function Profile() {

    const navigate = useNavigate();

    const [showBookModal, setShowBookModal] = useState(false);
    const [modalTitle, setModalTitle] = useState("");
    const [modalBooks, setModalBooks] = useState([]);
    const [favouriteBooks, setFavouriteBooks] = useState([]);
    const [ownedBooks, setOwnedBooks] = useState([]);

    const books = [
        "https://covers.openlibrary.org/b/id/10523338-M.jpg",
        "https://covers.openlibrary.org/b/id/12687817-M.jpg",
        "https://covers.openlibrary.org/b/id/8231856-M.jpg",
        "https://covers.openlibrary.org/b/id/240726-M.jpg",
    ];

    function openBookModal(title, books) {
        setModalTitle(title);
        setModalBooks(books);
        setShowBookModal(true);
    }

    const [readBooks, setReadBooks] = useState([]);


    useEffect(() => {
        const userId = localStorage.getItem("userId");

        if (!userId) {
            return;
        }

        fetch(`http://localhost:5287/api/UserBooks/read/${userId}`)
            .then(response => response.json())
            .then(data => setReadBooks(data))
            .catch(error => console.error(error));

        fetch(`http://localhost:5287/api/UserBooks/favourites/${userId}`)
            .then(response => response.json())
            .then(data => setFavouriteBooks(data))
            .catch(error => console.error(error));

        fetch(`http://localhost:5287/api/UserBooks/read/${userId}`)
            .then(response => response.json())
            .then(data => setReadBooks(data))
            .catch(error => console.error('Error loading read books:', error));
    }, []);

    return (
        <Container fluid className="bg-dark text-light min-vh-100 p-4">
            <Row>

                {/* Left Side */}
                <Col md={4}>
                    <Card bg="secondary" text="light">
                        <Card.Body>
                            <h4>Profile</h4>

                            <div
                                style={{
                                    width: '120px',
                                    height: '120px',
                                    backgroundColor: 'white',
                                    marginBottom: '20px'
                                }}
                            />

                            <p>Friends: 43</p>
                            <p>Following: 3</p>
                            <p>Trades: 43</p>
                        </Card.Body>
                    </Card>
                </Col>

                {/* Right Side */}
                <Col md={8}>

                    <Card bg="secondary" text="light" className="mb-3">
                        <Card.Body>
                            <h4>Favourites</h4>

                            <Row>
                                {books.map((cover, index) => (
                                    <Col key={index} xs="auto">
                                        <img
                                            src={cover}
                                            alt="Book Cover"
                                            style={{
                                                width: "100px",
                                                height: "150px",
                                                objectFit: "cover",
                                            }}
                                        />
                                    </Col>
                                ))}
                            </Row>
                        </Card.Body>
                    </Card>

                    <Card bg="secondary" text="light" className="mb-3">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h4 className="mb-0">Read ({readBooks.length})</h4>

                                <div>
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        className="me-2"
                                        onClick={() => openBookModal("Read Books", readBooks)}
                                    >
                                        Edit
                                    </Button>

                                    <Button
                                        variant="primary"
                                        size="sm"
                                        onClick={() => navigate("/search")}
                                    >
                                        Add
                                    </Button>
                                </div>
                            </div>
                            <Row>
                                {readBooks.map((book) => (
                                    <Col key={book.id} xs="auto">
                                        <img
                                            src={book.coverImageUrl || "https://placehold.co/100x150?text=Book"}
                                            alt={book.title}
                                            style={{
                                                width: "100px",
                                                height: "150px",
                                                objectFit: "cover",
                                            }}
                                        />
                                    </Col>
                                ))}
                            </Row>
                        </Card.Body>
                    </Card>

                    <Card bg="secondary" text="light">
                        <Card.Body>
                            <h4>Physical Collection (200)</h4>

                            <Row>
                                {books.map((cover, index) => (
                                    <Col key={index} xs="auto">
                                        <img
                                            src={cover}
                                            alt="Book Cover"
                                            style={{
                                                width: "100px",
                                                height: "150px",
                                                objectFit: "cover",
                                            }}
                                        />
                                    </Col>
                                ))}
                            </Row>
                        </Card.Body>
                    </Card>

                </Col>
            </Row>

            <BookModal
                show={showBookModal}
                onHide={() => setShowBookModal(false)}
                title={modalTitle}
                books={modalBooks}
            />

        </Container>
    );
}

export default Profile;