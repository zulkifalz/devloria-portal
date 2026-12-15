// Student login/signup and the separate admin login (/admin/login)
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { GoogleButton } from "../components/GoogleButton";
import { api, useSubmit } from "../lib/api";
import { PasswordInput } from "../components/PasswordInput";
const Field = ({ label, children }) => <label className="f"><span>{label}</span>{children}</label>;
export function Auth() {
  const [signup,set] = useState(false), [gerr,setGerr] = useState("");
  const [msg,submit] = useSubmit(async d => {
    if (signup && d.password !== d.confirm) throw new Error("Passwords do not match");
    const u = await api(signup ? "signup" : "login", d);
    localStorage.setItem("user", JSON.stringify(u));
    window.location.href = u.role === "admin" ? "/admin" : "/dashboard";
    return "";
  });
  return <div className="authwrap"><div className="authside"><img src="/logo.png" alt="Devloria"/><h2>{signup ? "Join Devloria Portal" : "Welcome back"}</h2><p>Your single place to apply, learn and track your progress.</p>
    <ul><li>Apply for courses and internships</li><li>Track your application status</li><li>Submit projects and view your marks</li><li>Receive your certificate</li></ul></div>
    <form className="authform" onSubmit={submit}><h2>{signup ? "Create your account" : "Log in to your account"}</h2>
      {signup && <Field label="Full name"><input name="name" required minLength="3" autoComplete="name" placeholder="As on your CNIC"/></Field>}
      <Field label="Email address"><input name="email" type="email" required autoComplete="email" placeholder="you@example.com"/></Field>
      {signup && <Field label="Mobile number"><input name="phone" type="tel" required minLength="10" autoComplete="tel" placeholder="03XX XXXXXXX"/></Field>}
      <Field label="Password"><PasswordInput name="password" required minLength="8" autoComplete={signup ? "new-password" : "current-password"} placeholder="At least 8 characters"/></Field>
      {signup && <Field label="Confirm password"><PasswordInput name="confirm" required minLength="8" autoComplete="new-password"/></Field>}
      {signup && <><input name="website" tabIndex="-1" autoComplete="off" className="hp" aria-hidden="true"/><label className="human"><input type="checkbox" name="human" required/> I am not a robot</label></>}
      {!signup && <p style={{textAlign:"right",margin:0}}><Link to="/forgot-password">Forgot password?</Link></p>}
      <button className="btn">{signup ? "Create account" : "Log in"}</button><p role="status">{msg || gerr}</p>
      <GoogleButton onError={setGerr}/>
      <button type="button" className="link" onClick={() => set(!signup)}>{signup ? "Already have an account? Log in" : "New here? Create an account"}</button></form></div>;
}
export function AdminLogin() {
  const [msg,submit] = useSubmit(async d => { const u = await api("login", d); if (u.role !== "admin") throw new Error("This login is for administrators only"); localStorage.setItem("user", JSON.stringify(u)); window.location.href = "/admin"; return ""; });
  return <form className="panel authform" style={{maxWidth:440,margin:"60px auto"}} onSubmit={submit}><img src="/logo.png" alt="Devloria" style={{width:170,margin:"auto"}}/><h2>Admin login</h2><Field label="Email address"><input name="email" type="email" required/></Field><Field label="Password"><PasswordInput name="password" required/></Field><p style={{textAlign:"right",margin:0}}><Link to="/forgot-password">Forgot password?</Link></p><button className="btn">Log in</button><p role="status">{msg}</p></form>;
}
