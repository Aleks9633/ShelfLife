import { useState } from "react";

function Register() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    async function register() {
        const response = await fetch(
            "http://localhost:5287/api/Auth/register",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

        if (response.ok) {
            alert("Registration successful");
        }
        else {
            alert("Registration failed");
        }
    }

    return (
        <div className="bg-dark text-light min-vh-100 p-4">
            <h1>Register</h1>

            <div className="mb-3">
                <label>Email</label>
                <input
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
            </div>

            <div className="mb-3">
                <label>Password</label>
                <input
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
            </div>

            <button
                className="btn btn-primary"
                onClick={register}
            >
                Register
            </button>
        </div>
    );
}

export default Register;