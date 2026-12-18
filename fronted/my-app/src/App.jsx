import React from "react";
import { Routes, Route } from "react-router-dom";
import Signup from "./components/Signup";
import Login from "./components/Login";
import Home from "./components/Home";
import Write from "./components/Write";
import Dashboard from "./components/Dashboard";
import Story from "./components/Story";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/write" element={<Write />} />
      <Route path="/Write" element={<Write />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/story/:id" element={<Story />} />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}

export default App;
