import { useState } from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Card from "react-bootstrap/Card";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";

function Messages() {
    const [selectedConversationId, setSelectedConversationId] = useState(1);
    const [newMessage, setNewMessage] = useState("");

    const conversations = [
        {
            id: 1,
            userName: "testemail@testemail.com",
            listingTitle: "The Hobbit",
            lastMessage: "Would you trade for Dune?"
        },
        {
            id: 2,
            userName: "testemail2@testemail2.com",
            listingTitle: "1984",
            lastMessage: "Is this still available?"
        }
    ];

    const messages = [
        {
            id: 1,
            conversationId: 1,
            sender: "them",
            body: "Hey, would you trade The Hobbit for Dune?"
        },
        {
            id: 2,
            conversationId: 1,
            sender: "me",
            body: "Maybe. What condition is Dune in?"
        },
        {
            id: 3,
            conversationId: 1,
            sender: "them",
            body: "Pretty good, only light wear."
        }
    ];

    const selectedMessages = messages.filter(
        message => message.conversationId === selectedConversationId
    );

    function sendMessage() {
        if (!newMessage.trim()) {
            return;
        }

        console.log("Send message:", newMessage);
        setNewMessage("");
    }

    return (
        <Container fluid className="bg-dark text-light min-vh-100 p-4">
            <h1 className="mb-4">Messages</h1>

            <Row>
                <Col md={4}>
                    <Card bg="secondary" text="light">
                        <Card.Body>
                            <h4>Conversations</h4>

                            {conversations.map(conversation => (
                                <Card
                                    key={conversation.id}
                                    bg={selectedConversationId === conversation.id ? "dark" : "secondary"}
                                    text="light"
                                    className="mb-2"
                                    onClick={() => setSelectedConversationId(conversation.id)}
                                    style={{ cursor: "pointer" }}
                                >
                                    <Card.Body>
                                        <h6>{conversation.userName}</h6>
                                        <p className="mb-1">
                                            Listing: {conversation.listingTitle}
                                        </p>
                                        <small>{conversation.lastMessage}</small>
                                    </Card.Body>
                                </Card>
                            ))}
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={8}>
                    <Card bg="secondary" text="light">
                        <Card.Body>
                            <h4>Conversation</h4>

                            <div className="mb-3">
                                {selectedMessages.map(message => (
                                    <div
                                        key={message.id}
                                        className={
                                            message.sender === "me"
                                                ? "text-end mb-2"
                                                : "text-start mb-2"
                                        }
                                    >
                                        <span
                                            className={
                                                message.sender === "me"
                                                    ? "badge bg-primary p-2"
                                                    : "badge bg-dark p-2"
                                            }
                                        >
                                            {message.body}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <Form.Group className="mb-3">
                                <Form.Control
                                    as="textarea"
                                    rows={3}
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type your message..."
                                />
                            </Form.Group>

                            <Button variant="primary" onClick={sendMessage}>
                                Send
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}

export default Messages;