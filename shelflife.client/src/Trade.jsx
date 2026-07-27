import { useEffect, useState } from "react";
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import Form from 'react-bootstrap/Form';
import Container from 'react-bootstrap/Container';
import { useNavigate } from "react-router-dom";

function Trade() {
    const userId = localStorage.getItem("userId");
    const navigate = useNavigate();


    const [listings, setListings] = useState([]);
    const [ownedBooks, setOwnedBooks] = useState([]);

    const [showModal, setShowModal] = useState(false);
    const [selectedUserBookId, setSelectedUserBookId] = useState("");
    const [condition, setCondition] = useState("");
    const [desiredBookTitle, setDesiredBookTitle] = useState("");

    useEffect(() => {

        if (!userId) {
            console.error("No user logged in");
            return;
        }

        console.log(userId);

        loadListings();
    }, []);

    async function loadListings() {
        const response = await fetch(`http://localhost:5287/api/Listings/trade/${userId}`);
        const data = await response.json();
        setListings(data);
    }

    async function openCreateListingModal() {
        const response = await fetch(`http://localhost:5287/api/UserBooks/owned/${userId}`);
        const data = await response.json();

        setOwnedBooks(data);
        setShowModal(true);
    }

    async function createListing() {
        await fetch("http://localhost:5287/api/Listings/trade", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userBookId: Number(selectedUserBookId),
                condition: condition,
                desiredBookTitle: desiredBookTitle
            })
        });

        setShowModal(false);
        setSelectedUserBookId("");
        setCondition("");
        setDesiredBookTitle("");

        loadListings();
    }

    async function startConversation(listing) {
        const userId = localStorage.getItem("userId");

        if (!userId) {
            console.error("No user logged in.");
            return;
        }

        const otherUserId = listing.userBook.userId;

        try {
            const response = await fetch(
                "http://localhost:5287/api/Conversations/start",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        currentUserId: userId,
                        otherUserId: otherUserId
                    })
                }
            );

            if (!response.ok) {
                throw new Error("Failed to start conversation.");
            }

            const conversation = await response.json();

            navigate(`/messages?conversationId=${conversation.id}`);
        }
        catch (error) {
            console.error("Error starting conversation:", error);
        }
    }

    return (
        <Container fluid className="bg-dark text-light min-vh-100 p-4">
            <h1>Trade Marketplace</h1>

            <Button variant="primary" onClick={openCreateListingModal}>
                Create Listing
            </Button>

            <hr />

            {listings.map((listing) => (
                <div
                    key={listing.id}
                    style={{
                        border: "1px solid gray",
                        padding: "10px",
                        marginBottom: "10px"
                    }}
                >
                    <h3>{listing.userBook.book.title}</h3>
                    <p>Author: {listing.userBook.book.author}</p>
                    <p>Condition: {listing.condition}</p>
                    <p>Wants: {listing.desiredBookTitle}</p>

                    <Button
                        variant="success"
                        onClick={() => startConversation(listing)}
                    >
                        Trade
                    </Button>
                </div>
            ))}

            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Create Trade Listing</Modal.Title>
                </Modal.Header>

                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Book to trade</Form.Label>
                            <Form.Select
                                value={selectedUserBookId}
                                onChange={(e) => setSelectedUserBookId(e.target.value)}
                            >
                                <option value="">Select a book</option>

                                {ownedBooks.map((book) => (
                                    <option key={book.userBookId} value={book.userBookId}>
                                        {book.title}
                                    </option>
                                ))}
                            </Form.Select>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Condition</Form.Label>
                            <Form.Control
                                type="text"
                                value={condition}
                                onChange={(e) => setCondition(e.target.value)}
                                placeholder="Good, Like New, Used..."
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Desired book</Form.Label>
                            <Form.Control
                                type="text"
                                value={desiredBookTitle}
                                onChange={(e) => setDesiredBookTitle(e.target.value)}
                                placeholder="Dune"
                            />
                        </Form.Group>
                    </Form>
                </Modal.Body>

                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>
                        Cancel
                    </Button>

                    <Button
                        variant="primary"
                        onClick={createListing}
                        disabled={!selectedUserBookId || !condition}
                    >
                        Create Listing
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
}

export default Trade;