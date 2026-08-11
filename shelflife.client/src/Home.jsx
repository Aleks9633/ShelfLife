import { useEffect, useState } from "react";
import Container from "react-bootstrap/Container";
import Card from "react-bootstrap/Card";
import Button from "react-bootstrap/Button";
import { useNavigate } from "react-router-dom";
import StarRating from "./StarRating";

function ActorLink({ id, name, navigate }) {
    return (
        <span
            role="button"
            onClick={() => navigate(`/users/${id}`)}
            style={{ cursor: "pointer", fontWeight: "bold" }}
        >
            {name}
        </span>
    );
}

function ActivityCover({ src }) {
    if (!src) {
        return null;
    }

    return (
        <img
            src={src}
            alt=""
            style={{
                width: "50px",
                height: "75px",
                objectFit: "cover",
                marginRight: "12px",
                flexShrink: 0
            }}
        />
    );
}

function ActivityItem({ activity, navigate }) {
    const actor = (
        <ActorLink id={activity.actorId} name={activity.actorName} navigate={navigate} />
    );

    let cover = null;
    let body = null;

    if (activity.type === "MarkedRead") {
        cover = activity.bookCoverImageUrl;
        body = <>{actor} marked <strong>{activity.bookTitle}</strong> as read</>;
    }
    else if (activity.type === "Reviewed") {
        cover = activity.bookCoverImageUrl;
        body = (
            <>
                <div>{actor} reviewed <strong>{activity.bookTitle}</strong></div>

                {activity.rating && (
                    <div className="mt-1">
                        <StarRating value={activity.rating} readOnly />
                    </div>
                )}

                {activity.reviewText && (
                    <p className="mb-0 mt-1 fst-italic">"{activity.reviewText}"</p>
                )}
            </>
        );
    }
    else if (activity.type === "Followed") {
        body = (
            <>
                {actor} started following{" "}
                <ActorLink id={activity.targetUserId} name={activity.targetUserName} navigate={navigate} />
            </>
        );
    }
    else if (activity.type === "ListedForTrade") {
        cover = activity.listedBookCoverImageUrl;
        body = (
            <>
                {actor} listed <strong>{activity.listedBookTitle}</strong> for trade
                {activity.desiredBookTitle && (
                    <span> (wants: {activity.desiredBookTitle})</span>
                )}
            </>
        );
    }
    else {
        return null;
    }

    return (
        <Card bg="secondary" text="light" className="mb-2">
            <Card.Body className="d-flex align-items-start">
                <ActivityCover src={cover} />

                <div>
                    {body}

                    <div>
                        <small>{new Date(activity.createdAt).toLocaleString()}</small>
                    </div>
                </div>
            </Card.Body>
        </Card>
    );
}

function Home() {
    const navigate = useNavigate();
    const userId = localStorage.getItem("userId");

    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(!!userId);

    useEffect(() => {
        if (!userId) {
            return;
        }

        fetch(`http://localhost:5287/api/Activities/feed/${userId}`)
            .then((response) => response.json())
            .then((data) => setActivities(data))
            .catch((error) => console.error(error))
            .finally(() => setLoading(false));
    }, [userId]);

    return (
        <Container fluid className="bg-dark text-light min-vh-100 p-4">
            <h1 className="mb-4">Home</h1>

            {!userId && <p>Log in to see your feed.</p>}

            {userId && loading && <p>Loading feed...</p>}

            {userId && !loading && activities.length === 0 && (
                <Card bg="secondary" text="light">
                    <Card.Body>
                        <p className="mb-3">
                            No activity yet. Follow other readers to see what they're up to.
                        </p>

                        <Button variant="primary" onClick={() => navigate("/users/search")}>
                            Find people to follow
                        </Button>
                    </Card.Body>
                </Card>
            )}

            {userId && !loading && activities.length > 0 && (
                <div style={{ maxWidth: "700px" }}>
                    {activities.map((activity) => (
                        <ActivityItem key={activity.id} activity={activity} navigate={navigate} />
                    ))}
                </div>
            )}
        </Container>
    );
}

export default Home;
