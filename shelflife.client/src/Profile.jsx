import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import BookModal from "./BookModal";

const MAX_FAVOURITES = 4;

function Profile() {

    const navigate = useNavigate();

    const [showBookModal, setShowBookModal] = useState(false);
    const [modalTitle, setModalTitle] = useState("");
    const [modalBooks, setModalBooks] = useState([]);
    const [favouriteBooks, setFavouriteBooks] = useState([]);
    const [ownedBooks, setOwnedBooks] = useState([]);
    const [readBooks, setReadBooks] = useState([]);
    const userId = localStorage.getItem("userId");
    const userName = localStorage.getItem("userName");

    function openBookModal(title, books) {
        setModalTitle(title);
        setModalBooks(books);
        setShowBookModal(true);
    }

    function loadFavourites() {
        if (!userId) {
            return;
        }

        fetch(`http://localhost:5287/api/UserBooks/favourites/${userId}`)
            .then(response => response.json())
            .then(data => setFavouriteBooks(data))
            .catch(error => console.error(error));
    }

    useEffect(() => {
        if (!userId) {
            return;
        }

        fetch(`http://localhost:5287/api/UserBooks/read/${userId}`)
            .then(response => response.json())
            .then(data => setReadBooks(data))
            .catch(error => console.error(error));

        fetch(`http://localhost:5287/api/UserBooks/owned/${userId}`)
            .then(response => response.json())
            .then(data => setOwnedBooks(data))
            .catch(error => console.error(error));

        loadFavourites();
    }, [userId]);

    const favouriteBookIds = favouriteBooks.map((book) => book.bookId);

    return (
        <Container fluid className="bg-dark text-light min-vh-100 p-4">
            <Row>

                {/* Left Side */}
                <Col md={4}>
                    <Card bg="secondary" text="light">
                        <Card.Body>
                            <h4>{userName || "Profile"}</h4>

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
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h4 className="mb-0">
                                    Favourites ({favouriteBooks.length}/{MAX_FAVOURITES})
                                </h4>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => openBookModal("Favourites", favouriteBooks)}
                                >
                                    Edit
                                </Button>
                            </div>

                            {favouriteBooks.length === 0 && (
                                <p className="mb-0">
                                    No favourites yet. Mark up to {MAX_FAVOURITES} books as
                                    favourites from your Read or Physical Collection lists.
                                </p>
                            )}

                            <Row>
                                {favouriteBooks.map((book) => (
                                    <Col key={book.bookId} xs="auto">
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
                                        onClick={() => navigate("/search?target=read")}
                                    >
                                        Add
                                    </Button>
                                </div>
                            </div>
                            <Row>
                                {readBooks.map((book) => (
                                    <Col key={book.bookId} xs="auto">
                                        <img
                                            src={
                                                book.coverImageUrl ||
                                                "https://placehold.co/100x150?text=Book"
                                            }
                                            alt={book.title}
                                            style={{
                                                width: "100px",
                                                height: "150px",
                                                objectFit: "cover"
                                            }}
                                        />
                                    </Col>
                                ))}
                            </Row>
                        </Card.Body>
                    </Card>

                    <Card bg="secondary" text="light">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h4 className="mb-0">
                                    Physical Collection ({ownedBooks.length})
                                </h4>

                                <div>
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        className="me-2"
                                        onClick={() =>
                                            openBookModal("Physical Collection", ownedBooks)
                                        }
                                    >
                                        Edit
                                    </Button>

                                    <Button
                                        variant="primary"
                                        size="sm"
                                        onClick={() => navigate("/search?target=owned")}
                                    >
                                        Add
                                    </Button>
                                </div>
                            </div>

                            <Row>
                                {ownedBooks.map((book) => (
                                    <Col key={book.bookId} xs="auto">
                                        <img
                                            src={book.coverImageUrl || "https://placehold.co/100x150?text=Book"}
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
                favouriteBookIds={favouriteBookIds}
                onFavouriteChange={loadFavourites}
            />

        </Container>
    );
}

export default Profile;
