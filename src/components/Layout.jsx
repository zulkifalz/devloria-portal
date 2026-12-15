// Public header, footer and floating WhatsApp button
import React from "react";
import { Link } from "react-router-dom";
import { user } from "../lib/api";
import { links, whatsapp } from "../links";
export function Navbar() {
  const u = user();
  return <nav><Link to="/" className="logoL" style={{marginRight:"auto"}}><img className="logo" src="/logo.png" alt="Devloria"/></Link><a href="https://www.devloria.com">Main Website</a><Link to="/courses">Courses</Link><Link to="/internships">Internships</Link><Link to="/apply">Apply</Link>{u?.role==="student" && <Link to="/dashboard">My Dashboard</Link>}
    {u ? <a href="/login" onClick={()=>localStorage.removeItem("user")}>Logout</a> : <Link to="/login">Login</Link>}<Link className="btn" to="/apply">Apply Now</Link></nav>;
}
const Ico = {
  instagram: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>,
  facebook: <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v7h4v-7h3l1-4h-4V8z"/></svg>,
  linkedin: <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9h4v11H4zM6 3.5a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6zM10 9h3.8v1.6c.6-1 1.9-1.9 3.8-1.9 3.5 0 4.4 2.3 4.4 5.3V20h-4v-5.2c0-1.4 0-3-1.9-3s-2.1 1.4-2.1 2.9V20h-4z"/></svg>,
  portfolio: <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 6V4h6v2h5a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5zm2 0h2V5h-2v1z"/></svg>
};
const LABEL = { instagram:"Instagram", facebook:"Facebook page", linkedin:"LinkedIn", portfolio:"Portfolio" };
export const Footer = () => <footer className="ft"><div className="ftgrid">
  <div><img className="ftlogo" src="/logo.png" alt="Devloria"/><p>Devloria is a modern digital solutions company helping businesses grow online while training the next generation of digital professionals.</p>
    <div className="social">{Object.keys(Ico).filter(k => links[k]).map(k => <a key={k} href={links[k]} target="_blank" rel="noreferrer" aria-label={LABEL[k]} title={LABEL[k]}>{Ico[k]}</a>)}</div></div>
  <div><h4>Explore</h4><Link to="/courses">Courses</Link><Link to="/internships">Internships</Link><Link to="/apply">Apply now</Link><Link to="/login">Student login</Link><a href="https://www.devloria.com">Main website</a></div>
  <div><h4>Contact</h4><a href="mailto:info@devloria.com">info@devloria.com</a>{whatsapp.map(([t,n]) => <a key={n} href={"https://wa.me/" + n} target="_blank" rel="noreferrer">WhatsApp: {t}</a>)}<span>Global and remote services</span></div></div>
  <div className="ftbar">Devloria Tech (Pvt) Ltd. Building future with technology.</div></footer>;
export const WhatsAppButton = () => <a className="wa" target="_blank" rel="noreferrer" href="https://wa.me/923341118218?text=Hi%20Devloria%2C%20I%20want%20to%20know%20about%20your%20courses">Chat with us</a>;
