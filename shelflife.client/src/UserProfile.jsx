import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Card from "react-bootstrap/Card";
import Button from "react-bootstrap/Button";
import PublicBookModal from "./PublicBookModal";
import { useNavigate } from "react-router-dom";


function UserProfile() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [readBooks, setReadBooks] = useState([]);
    const [favouriteBooks, setFavouriteBooks] = useState([]);
    const [ownedBooks, setOwnedBooks] = useState([]);

    const [showBookModal, setShowBookModal] = useState(false);
    const [modalTitle, setModalTitle] = useState("");
    const [modalBooks, setModalBooks] = useState([]);

    useEffect(() => {
        fetch(`http://localhost:5287/api/Users/${id}`)
            .then(response => response.json())
            .then(data => setUser(data))
            .catch(error => console.error(error));

        fetch(`http://localhost:5287/api/UserBooks/read/${id}`)
            .then(response => response.json())
            .then(data => setReadBooks(data))
            .catch(error => console.error(error));

        fetch(`http://localhost:5287/api/UserBooks/favourites/${id}`)
            .then(response => response.json())
            .then(data => setFavouriteBooks(data))
            .catch(error => console.error(error));

        fetch(`http://localhost:5287/api/UserBooks/owned/${id}`)
            .then(response => response.json())
            .then(data => setOwnedBooks(data))
            .catch(error => console.error(error));
    }, [id]);

    function openBookModal(title, books) {
        setModalTitle(title);
        setModalBooks(books);
        setShowBookModal(true);
    }

    async function startConversation() {
        const currentUserId =
            localStorage.getItem("userId");

        const response = await fetch(
            "http://localhost:5287/api/Conversations/start",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    currentUserId,
                    otherUserId: id
                })
            }
        );

        const conversation = await response.json();

        navigate(`/messages/${conversation.id}`);
    }

    function renderBookRow(books) {
        return (
            <Row>
                {books.slice(0, 4).map((book) => (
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
        );
    }

    if (!user) {
        return (
            <Container fluid className="bg-dark text-light min-vh-100 p-4">
                <p>Loading profile...</p>
            </Container>
        );
    }

    return (
        <Container fluid className="bg-dark text-light min-vh-100 p-4">
            <Row>
                <Col md={4}>
                    <Button
                        variant="primary"
                        className="mt-3"
                        onClick={startConversation}
                    >
                        Message User
                    </Button>
                    <Card bg="secondary" text="light">
                        <Card.Body>
                            <h4>{user.userName}</h4>

                            <div
                                style={{
                                    width: "120px",
                                    height: "120px",
                                    backgroundColor: "white",
                                    marginBottom: "20px"
                                }}
                            />

                            <p>{user.bio || "No bio yet."}</p>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={8}>
                    <Card bg="secondary" text="light" className="mb-3">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h4 className="mb-0">Favourites ({favouriteBooks.length})</h4>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => openBookModal("Favourite Books", favouriteBooks)}
                                >
                                    Show All
                                </Button>
                            </div>

                            {renderBookRow(favouriteBooks)}
                        </Card.Body>
                    </Card>

                    <Card bg="secondary" text="light" className="mb-3">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h4 className="mb-0">Read ({readBooks.length})</h4>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => openBookModal("Read Books", readBooks)}
                                >
                                    Show All
                                </Button>
                            </div>

                            {renderBookRow(readBooks)}
                        </Card.Body>
                    </Card>

                    <Card bg="secondary" text="light">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h4 className="mb-0">Physical Collection ({ownedBooks.length})</h4>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => openBookModal("Physical Collection", ownedBooks)}
                                >
                                    Show All
                                </Button>
                            </div>

                            {renderBookRow(ownedBooks)}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <PublicBookModal
                show={showBookModal}
                onHide={() => setShowBookModal(false)}
                title={modalTitle}
                books={modalBooks}
            />
        </Container>
    );
}

export default UserProfile;