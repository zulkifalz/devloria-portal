// Routes of the whole app. Admin area has its own layout (no public header or footer).
import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { loadPrograms } from "./lib/api";
import { Navbar, Footer, WhatsAppButton } from "./components/Layout";
import Guard from "./components/Guard";
import Home from "./pages/Home";
import { List, Detail } from "./pages/Courses";
import { Auth, AdminLogin } from "./pages/Auth";
import { Apply } from "./pages/Apply";
import { Forgot, Reset } from "./pages/Reset";
import { StudentDashboard } from "./student/StudentDashboard";
import { AdminDashboard } from "./admin/AdminDashboard";

function Shell() {
  const adminArea = useLocation().pathname.startsWith("/admin");
  return (
    <>
      {!adminArea && <Navbar />}
      <main className={adminArea ? "adm" : ""}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<List type="course" />} />
          <Route path="/internships" element={<List type="internship" />} />
          <Route path="/course/:slug" element={<Detail type="course" />} />
          <Route path="/internship/:slug" element={<Detail type="internship" />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/forgot-password" element={<Forgot />} />
          <Route path="/reset-password" element={<Reset />} />
          <Route path="/apply" element={<Apply />} />
          <Route path="/dashboard" element={<Guard role="student"><StudentDashboard /></Guard>} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<Guard role="admin"><AdminDashboard /></Guard>} />
        </Routes>
      </main>
      {!adminArea && (
        <>
          <Footer />
          <WhatsAppButton />
        </>
      )}
    </>
  );
}

export default function App() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    loadPrograms().catch(() => {}).finally(() => setOk(true));
  }, []);
  return ok ? <BrowserRouter><Shell /></BrowserRouter> : <div className="skel"><i /><i /><i /><i /><i /><i /></div>;
}