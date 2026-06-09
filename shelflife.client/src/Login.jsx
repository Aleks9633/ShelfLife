import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    async function login() {
        const response = await fetch(
            "http://localhost:5287/api/Auth/login",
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

        if (!response.ok) {
            alert("Login failed");
            return;
        }

        const data = await response.json();

        localStorage.setItem(
            "userId",
            data.userId
        );

        localStorage.setItem(
            "userName",
            data.userName
        );

        navigate("/Home");
    }

    return (
        <div className="bg-dark text-light min-vh-100 p-4">
            <h1>Login</h1>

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
                onClick={login}
            >
                Login
            </button>
        </div>
    );
}

export default Login;