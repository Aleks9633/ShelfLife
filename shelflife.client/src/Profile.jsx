import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';

function Profile() {

    const books = [
        "https://covers.openlibrary.org/b/id/10523338-M.jpg",
        "https://covers.openlibrary.org/b/id/12687817-M.jpg",
        "https://covers.openlibrary.org/b/id/8231856-M.jpg",
        "https://covers.openlibrary.org/b/id/240726-M.jpg",
    ];

    return (
        <Container fluid className="bg-dark text-light min-vh-100 p-4">

            {/* Header */}
            <Row className="mb-3">
                <Col>
                    <h1>ShelfLife</h1>
                </Col>
            </Row>

            {/* Navigation */}
            <Row className="mb-4">
                <Col>
                    <Button variant="secondary" className="w-100">
                        Recommended
                    </Button>
                </Col>
                <Col>
                    <Button variant="secondary" className="w-100">
                        Trade
                    </Button>
                </Col>
                <Col>
                    <Button variant="secondary" className="w-100">
                        Buy
                    </Button>
                </Col>
                <Col>
                    <Button variant="secondary" className="w-100">
                        Forum
                    </Button>
                </Col>
                <Col>
                    <Button variant="secondary" className="w-100">
                        Profile
                    </Button>
                </Col>
                {/*<Col>Trade</Col>*/}
                {/*<Col>Buy</Col>*/}
                {/*<Col>Forum</Col>*/}
                {/*<Col>Profile</Col>*/}
            </Row>

            {/* Main Content */}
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
                            <h4>Read (230)</h4>
                            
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

        </Container>
    );
}

export default Profile;