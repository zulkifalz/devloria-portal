// Route protection: students and admins only see their own area
import React from "react";
import { Navigate } from "react-router-dom";
import { user } from "../lib/api";

const Guard = ({ role, children }) => { const u = user(); if (!u) return <Navigate to={role==="admin"?"/admin/login":"/login"} replace/>; if (u.role !== role) return <Navigate to={u.role==="admin"?"/admin":"/dashboard"} replace/>; return children; };
export default Guard;
