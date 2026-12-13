// /apply: choose course or internship, then fill the application form
import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { universities } from "../data";
import { api, user, names, useSubmit, toDataUrl } from "../lib/api";
const F = ({ label, children }) => <label className="f"><span>{label}</span>{children}</label>;
const Opts = ({ list }) => <>{list.map(o => <option key={o}>{o}</option>)}</>;
const SEMESTERS = ["1st","2nd","3rd","4th","5th","6th","7th","8th","Graduated"];
export function Apply() {
  const [q] = useSearchParams(), [type,setType] = useState(q.get("type") || ""), [photo,setPhoto] = useState(""), [prog,setProg] = useState(q.get("track") || ""), [perr,setPerr] = useState("");
  const [msg,submit] = useSubmit(async d => { if (!photo) throw new Error("Please upload your photo"); await api("applications", { ...d, type, photo }); return "Application submitted. You will receive a confirmation email and an update once it is reviewed."; });
  const pick = async e => { setPerr(""); try { setPhoto(await toDataUrl(e.target.files[0])); } catch (x) { setPerr(x.message); } };
  if (!user()) return <div className="wrap"><section><h2>Log in to apply</h2><p className="sub">You need an account to submit an application.</p><Link className="btn" to="/login">Log in or sign up</Link></section></div>;
  if (!type) return <div className="wrap"><section><h2>What would you like to apply for?</h2><p className="sub">Choose a path to open the application form.</p>
    <div className="chooser"><button onClick={()=>setType("course")}><h3>Course</h3><p>Structured 2-month training with a certificate.</p></button><button onClick={()=>setType("internship")}><h3>Internship</h3><p>Hands-on project work with an offer letter and completion letter.</p></button></div></section></div>;
  return <form className="aform" onSubmit={submit}><h2>{type === "course" ? "Course" : "Internship"} application</h2><p className="sub">Fields marked with * are required. <button type="button" className="link" onClick={()=>setType("")}>Change type</button></p>
    <div className="fsec"><h3>1. Personal details</h3><div className="fgrid">
      <F label="Full name *"><input value={user().name} readOnly/></F><F label="Father's name *"><input name="fatherName" required/></F>
      <F label="Date of birth *"><input name="dob" type="date" required/></F><F label="City *"><input name="city" required/></F>
      <F label="Phone number *"><input name="phone" type="tel" required minLength="10" placeholder="03XX XXXXXXX"/></F><F label="Address *"><input name="address" required/></F></div></div>
    <div className="fsec"><h3>2. Education</h3><div className="fgrid">
      <F label="Current qualification *"><select name="qualification" defaultValue="" required><option value="" disabled>Select</option><Opts list={["Matriculation","Intermediate","Bachelor's","Master's","Diploma","Other"]}/></select></F>
      <F label="University or college *"><input name="university" list="unis" required placeholder="Start typing to search"/><datalist id="unis">{universities.map(u => <option key={u} value={u}/>)}</datalist></F>
      <F label="Field of study or department *"><input name="field" required placeholder="e.g. Computer Science"/></F>
      <F label="Current semester or graduated *"><select name="semester" defaultValue="" required><option value="" disabled>Select</option><Opts list={SEMESTERS}/></select></F></div></div>
    <div className="fsec"><h3>3. Program</h3><div className="fgrid">
      <F label={(type === "course" ? "Course" : "Internship") + " you want to join *"}><select name="track" value={prog} onChange={e=>setProg(e.target.value)} required><option value="" disabled>Select</option><Opts list={[...names(),"Others"]}/></select></F>
      {prog === "Others" && <F label="Please specify *"><input name="otherProgram" required/></F>}</div></div>
    <div className="fsec"><h3>4. Availability</h3><div className="fgrid">
      <F label="Available timing *"><select name="availability" defaultValue="" required><option value="" disabled>Select</option><Opts list={["Morning (9 AM to 1 PM)","Afternoon (1 PM to 5 PM)","Evening (5 PM to 9 PM)","Flexible"]}/></select></F>
      <F label="Mode *"><select name="mode" defaultValue="" required><option value="" disabled>Select</option><option value="Online">Remote</option><option value="Onsite">Onsite</option></select></F></div></div>
    <div className="fsec"><h3>5. Your photo</h3><div className="photo">{photo ? <img src={photo} alt="Your preview"/> : <div className="ph">No photo</div>}<div><input type="file" accept="image/*" onChange={pick}/><p className="sub" style={{margin:"8px 0 0"}}>A clear, recent passport-style photo (JPG or PNG).</p><p>{perr}</p></div></div></div>
    <button className="btn">Submit application</button><p role="status">{msg}</p></form>;
}
