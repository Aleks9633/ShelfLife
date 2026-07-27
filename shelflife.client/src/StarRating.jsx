function StarRating({ value, onChange, readOnly = false }) {
    const stars = [1, 2, 3, 4, 5];

    return (
        <span>
            {stars.map((star) => (
                <span
                    key={star}
                    onClick={readOnly ? undefined : () => onChange(star)}
                    style={{
                        cursor: readOnly ? "default" : "pointer",
                        color: star <= (value || 0) ? "gold" : "#6c757d",
                        fontSize: "1.2rem"
                    }}
                >
                    {"★"}
                </span>
            ))}
        </span>
    );
}

export default StarRating;
