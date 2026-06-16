import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Card from "react-bootstrap/Card";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";

function UserSearch() {
    const navigate = useNavigate();

    const [query, setQuery] = useState("");
    const [users, setUsers] = useState([]);

    async function searchUsers() {
        if (!query.trim()) {
            return;
        }

        const response = await fetch(
            `http://localhost:5287/api/Users/search?query=${encodeURIComponent(query)}`
        );

        const data = await response.json();
        setUsers(data);
    }

    return (
        <Container fluid className="bg-dark text-light min-vh-100 p-4">
            <h1>User Search</h1>

            <Form.Group className="mb-3">
                <Form.Label>Search users</Form.Label>
                <Form.Control
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by username..."
                />
            </Form.Group>

            <Button className="mb-4" onClick={searchUsers}>
                Search
            </Button>

            {users.map((user) => (
                <Card
                    key={user.id}
                    bg="secondary"
                    text="light"
                    className="mb-3"
                    style={{ cursor: "pointer" }}
                    onClick={() => navigate(`/users/${user.id}`)}
                >
                    <Card.Body>
                        <Row className="align-items-center">
                            <Col xs="auto">
                                <div
                                    style={{
                                        width: "60px",
                                        height: "60px",
                                        backgroundColor: "white",
                                        borderRadius: "50%"
                                    }}
                                />
                            </Col>

                            <Col>
                                <h5 className="mb-0">{user.userName}</h5>
                            </Col>
                        </Row>
                    </Card.Body>
                </Card>
            ))}
        </Container>
    );
}

export default UserSearch;