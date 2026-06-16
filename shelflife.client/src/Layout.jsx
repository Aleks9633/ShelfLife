import { Outlet, useNavigate } from "react-router-dom";
import Navbar from "react-bootstrap/Navbar";
import Nav from "react-bootstrap/Nav";
import Button from "react-bootstrap/Button";
import Container from "react-bootstrap/Container";

function Layout() {
    const navigate = useNavigate();

    function signOut() {
        localStorage.removeItem("userId");
        localStorage.removeItem("userName");

        navigate("/login");
    }

    return (
        <>
            <Navbar bg="dark" variant="dark">
                <Container fluid className="d-flex flex-column align-items-start">

                    {/* Header Row */}
                    <Navbar.Brand
                        style={{
                            cursor: "pointer",
                            fontSize: "2rem",
                            fontWeight: "bold"
                        }}
                        onClick={() => navigate("/home")}
                    >
                        ShelfLife
                    </Navbar.Brand>

                    {/* Navigation Row */}
                    <div className="d-flex align-items-center w-100 mt-2">

                        <Button
                            variant="secondary"
                            onClick={() => navigate(-1)}
                        >
                            Back
                        </Button>

                        <Nav className="ms-auto">
                            <Nav.Link onClick={() => navigate("/home")}>
                                Home
                            </Nav.Link>

                            <Nav.Link onClick={() => navigate("/Search")}>
                                Books
                            </Nav.Link>

                            <Nav.Link onClick={() => navigate("/trade")}>
                                Trade
                            </Nav.Link>

                            <Nav.Link onClick={() => navigate("/messages")}>
                                Messages
                            </Nav.Link>

                            <Nav.Link onClick={() => navigate("/profile")}>
                                Profile
                            </Nav.Link>

                            <Nav.Link onClick={() => navigate("/users/search")}>
                                Users
                            </Nav.Link>
                        </Nav>

                        <Button
                            variant="danger"
                            className="ms-3"
                            onClick={signOut}
                        >
                            Sign Out
                        </Button>

                    </div>

                </Container>
            </Navbar>

            <Outlet />
        </>
    );
}

export default Layout;