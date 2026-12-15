// Public header, footer and floating WhatsApp button
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { user } from "../lib/api";
import { links, whatsapp } from "../links";
export function Navbar() {
  const u = user(), [open,setOpen] = useState(false);
  return <nav className={open ? "open" : ""}><Link to="/" className="logoL" onClick={()=>setOpen(false)}><img className="logo" src="/logo.png" alt="Devloria"/></Link>
    <button className="burger" aria-label="Menu" aria-expanded={open} onClick={()=>setOpen(!open)}><span/><span/><span/></button>
    <div className="links" onClick={()=>setOpen(false)}><a href="https://www.devloria.com">Main Website</a><Link to="/courses">Courses</Link><Link to="/internships">Internships</Link><Link to="/apply">Apply</Link>{u?.role==="student" && <Link to="/dashboard">My Dashboard</Link>}
      {u ? <a href="/login" onClick={()=>localStorage.removeItem("user")}>Logout</a> : <Link to="/login">Login</Link>}<Link className="btn" to="/apply">Apply Now</Link></div></nav>;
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
export const WhatsAppButton = () => <a className="wa" aria-label="Chat on WhatsApp" target="_blank" rel="noreferrer" href="https://wa.me/923341118218?text=Hi%20Devloria%2C%20I%20want%20to%20know%20about%20your%20courses"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></a>;
