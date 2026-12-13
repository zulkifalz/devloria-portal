// Home: smaller sections (tech strip, universities strip, why, steps, programs, team, FAQ, final call to action)
import React from "react";
import { Link } from "react-router-dom";
import { universities } from "../data";
import { tools } from "../content";
import { Rv, Cards } from "../components/Common";
const Strip = ({ items, light }) => <div className={"marq"+(light?" light":"")}><div>{[...items,...items].map((u,i) => <span key={i}>{u}</span>)}</div></div>;
export const TechStrip = () => <Strip items={tools} light/>;
export const UniStrip = () => <Strip items={universities}/>;
export const ProgramsSection = ({ type, title, sub }) => <section className="wrap"><Rv><h2>{title}</h2><p className="sub">{sub}</p><Cards type={type}/></Rv></section>;
export const Why = () => <section className="wrap"><Rv><h2>Why Devloria</h2><p className="sub">Everything a student needs in one place.</p><div className="feat"><div><h3>Real projects</h3><p>Build portfolio-ready work, not just theory.</p></div><div><h3>Online and onsite</h3><p>Learn from anywhere or join us in person.</p></div><div><h3>Offer and completion letters</h3><p>Internships include both, plus a certificate.</p></div><div><h3>University forms</h3><p>We fill university internship forms for students.</p></div></div></Rv></section>;
export const Steps = () => <section className="wrap"><Rv><h2>How It Works</h2><p className="sub">From application to certificate in four steps.</p><div className="steps"><div><h3>Create account</h3><p>Sign up with your email.</p></div><div><h3>Apply</h3><p>Pick a course or internship track.</p></div><div><h3>Get approved</h3><p>Our team reviews and confirms.</p></div><div><h3>Learn and certify</h3><p>Finish projects and receive your certificate.</p></div></div></Rv></section>;
export const Team = () => <section className="wrap"><Rv><h2>Meet the Founders</h2><div className="feat"><div><h3>Zulkifal</h3><p>Founder and CEO</p></div><div><h3>Moin Ali</h3><p>Founder and COO</p></div></div></Rv></section>;
const FAQ = [["Who can apply?","Any student or graduate. Courses and internships are open to all universities."],["How long are the programs?","Every course and internship runs for 2 months, online or onsite."],["Do I get a certificate?","Yes. Completed courses get a Devloria certificate. Internships also get an offer letter and a completion letter."],["Is there a fee?","Fees are decided per program and can change. Contact info@devloria.com for the current fee."]];
export const Faq = () => <section className="wrap"><Rv><h2>FAQ</h2>{FAQ.map(([q,a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</Rv></section>;
export const Cta = () => <section className="wrap"><Rv className="cta"><h2>Ready to start?</h2><p>Join Devloria Portal today.</p><Link className="btn" to="/apply">Apply Now</Link></Rv></section>;
