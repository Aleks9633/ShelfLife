import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Profile from './Profile.jsx'
import Home from './Home.jsx'
import 'bootstrap/dist/css/bootstrap.min.css'
import Trade from './Trade.jsx'
import Registration from './Registration.jsx'
import Login from './Login.jsx'
import Messages from './Messages.jsx'
import Layout from './Layout.jsx'
import SearchPage from './SearchPage.jsx'
import UserSearch from "./UserSearch.jsx";
import UserProfile from "./UserProfile.jsx";

createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <BrowserRouter>
            <Routes>
                <Route element={<Layout />}>

                    <Route path="/home" element={<Home />} />

                    <Route path="/profile" element={<Profile />} />

                    <Route path="/trade" element={<Trade />} />

                    <Route path="/messages" element={<Messages />} />

                    <Route path="/messages/:conversationId" element={<Messages />} />

                    <Route path="/search" element={<SearchPage />} />

                    <Route path="/users/search" element={<UserSearch />} />

                    <Route path="/users/:id" element={<UserProfile />} />
                </Route>

                <Route path="/" element={<App />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Registration />} />

            </Routes>
        </BrowserRouter>
    </React.StrictMode>
)
