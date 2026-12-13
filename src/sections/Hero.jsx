// Home: hero (typing effect + animated code window) and rotating motivation line
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { typed, quotes } from "../content";
function Typewriter() {
  const [i,setI] = useState(0), [n,setN] = useState(0), [del,setDel] = useState(false);
  useEffect(() => {
    const w = typed[i], delay = !del && n === w.length ? 1300 : del ? 40 : 90;
    const id = setTimeout(() => { if (!del) { n < w.length ? setN(n+1) : setDel(true); } else if (n > 0) setN(n-1); else { setDel(false); setI((i+1) % typed.length); } }, delay);
    return () => clearTimeout(id);
  }, [i,n,del]);
  return <span className="typed">{typed[i].slice(0,n)}<i>|</i></span>;
}
const CODE = ["const student = {","  name: 'You',","  track: 'Your choice',","  goal: 'Get hired',","};","apply(student);"];
function Terminal() {
  const [n,setN] = useState(0);
  useEffect(() => { const id = setInterval(() => setN(x => (x+1) % (CODE.length+3)), 900); return () => clearInterval(id); }, []);
  return <div className="term"><div className="dots"><i/><i/><i/></div>{CODE.slice(0,n).map((l,k) => <p key={k}>{l}</p>)}<p className="cur">_</p></div>;
}
export function Hero() {
  return <header className="hero"><div><h1>Learn real skills and become <Typewriter/></h1>
    <p>Devloria Portal is where students apply for 2-month courses and internships in web, AI, cyber security, design and digital marketing, online and onsite.</p>
    <div className="acts"><Link className="btn" to="/apply">Apply Now</Link><Link className="btn ghost" to="/courses">Browse Courses</Link></div></div><Terminal/></header>;
}
export function Motivation() {
  const [i,setI] = useState(0);
  useEffect(() => { const id = setInterval(() => setI(x => (x+1) % quotes.length), 4500); return () => clearInterval(id); }, []);
  return <div className="quote"><p key={i}>{quotes[i]}</p></div>;
}
