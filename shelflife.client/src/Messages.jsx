import { useEffect, useState } from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Card from "react-bootstrap/Card";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useSearchParams } from "react-router-dom";

function Messages() {
    const userId = localStorage.getItem("userId");

    const [conversations, setConversations] = useState([]);
    const [selectedConversationId, setSelectedConversationId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [searchParams] = useSearchParams();
    const requestedConversationId =
        searchParams.get("conversationId");

    useEffect(() => {
        if (!userId) {
            console.error("No user logged in.");
            return;
        }

        loadConversations();
    }, []);

    async function loadConversations() {
        try {
            const response = await fetch(
                `http://localhost:5287/api/Conversations/user/${userId}`
            );

            if (!response.ok) {
                throw new Error("Failed to load conversations.");
            }

            const data = await response.json();

            setConversations(data);

            if (data.length > 0) {
                const matchingConversation = data.find(
                    conversation =>
                        conversation.id === Number(requestedConversationId)
                );

                if (matchingConversation) {
                    selectConversation(matchingConversation.id);
                }
                else {
                    selectConversation(data[0].id);
                }
            }
        }
        catch (error) {
            console.error("Error loading conversations:", error);
        }
    }

    async function selectConversation(conversationId) {
        setSelectedConversationId(conversationId);

        try {
            const response = await fetch(
                `http://localhost:5287/api/Messages/conversation/${conversationId}`
            );

            if (!response.ok) {
                throw new Error("Failed to load messages.");
            }

            const data = await response.json();

            setMessages(data);
        }
        catch (error) {
            console.error("Error loading messages:", error);
        }
    }

    async function sendMessage() {
        if (!newMessage.trim()) {
            return;
        }

        if (!selectedConversationId) {
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:5287/api/Messages",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        conversationId: selectedConversationId,
                        senderId: userId,
                        content: newMessage
                    })
                }
            );

            if (!response.ok) {
                throw new Error("Failed to send message.");
            }

            setNewMessage("");

            await selectConversation(selectedConversationId);
        }
        catch (error) {
            console.error("Error sending message:", error);
        }
    }

    return (
        <Container fluid className="bg-dark text-light min-vh-100 p-4">
            <h1 className="mb-4">Messages</h1>

            <Row>
                {/* Conversation list */}
                <Col md={4}>
                    <Card bg="secondary" text="light">
                        <Card.Body>
                            <h4>Conversations</h4>

                            {conversations.length === 0 && (
                                <p>No conversations yet.</p>
                            )}

                            {conversations.map((conversation) => (
                                <Card
                                    key={conversation.id}
                                    bg={
                                        selectedConversationId === conversation.id
                                            ? "dark"
                                            : "secondary"
                                    }
                                    text="light"
                                    className="mb-2"
                                    onClick={() =>
                                        selectConversation(conversation.id)
                                    }
                                    style={{ cursor: "pointer" }}
                                >
                                    <Card.Body>
                                        <h6 className="mb-1">
                                            {conversation.otherUserName}
                                        </h6>

                                        <small>
                                            Started{" "}
                                            {new Date(
                                                conversation.createdAt
                                            ).toLocaleString()}
                                        </small>
                                    </Card.Body>
                                </Card>
                            ))}
                        </Card.Body>
                    </Card>
                </Col>

                {/* Selected conversation */}
                <Col md={8}>
                    <Card bg="secondary" text="light">
                        <Card.Body>
                            <h4>Conversation</h4>

                            {!selectedConversationId && (
                                <p>Select a conversation.</p>
                            )}

                            {selectedConversationId && (
                                <>
                                    <div
                                        className="mb-3 p-3 bg-dark rounded"
                                        style={{
                                            minHeight: "400px",
                                            maxHeight: "500px",
                                            overflowY: "auto"
                                        }}
                                    >
                                        {messages.length === 0 && (
                                            <p>No messages yet.</p>
                                        )}

                                        {messages.map((message) => {
                                            const sentByCurrentUser =
                                                message.senderId === userId;

                                            return (
                                                <div
                                                    key={message.id}
                                                    className={
                                                        sentByCurrentUser
                                                            ? "text-end mb-3"
                                                            : "text-start mb-3"
                                                    }
                                                >
                                                    <span
                                                        className={
                                                            sentByCurrentUser
                                                                ? "d-inline-block bg-primary text-light p-2 rounded"
                                                                : "d-inline-block bg-secondary text-light p-2 rounded"
                                                        }
                                                        style={{
                                                            maxWidth: "75%",
                                                            whiteSpace: "pre-wrap"
                                                        }}
                                                    >
                                                        {message.content}
                                                    </span>

                                                    <div>
                                                        <small className="text-light">
                                                            {new Date(
                                                                message.sentAt
                                                            ).toLocaleString()}
                                                        </small>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <Form.Group className="mb-3">
                                        <Form.Control
                                            as="textarea"
                                            rows={3}
                                            value={newMessage}
                                            onChange={(event) =>
                                                setNewMessage(event.target.value)
                                            }
                                            placeholder="Type your message..."
                                        />
                                    </Form.Group>

                                    <Button
                                        variant="primary"
                                        onClick={sendMessage}
                                        disabled={!newMessage.trim()}
                                    >
                                        Send
                                    </Button>
                                </>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}

export default Messages;