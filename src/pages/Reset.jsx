// Forgot password and reset password pages
import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api, useSubmit } from "../lib/api";
import { PasswordInput } from "../components/PasswordInput";
const box = { maxWidth:460, margin:"60px auto" };
export function Forgot() {
  const [msg,submit] = useSubmit(async d => { await api("forgot", d); return "If an account exists for that email address, a reset link has been sent. Please check your inbox."; });
  return <form className="panel authform" style={box} onSubmit={submit}><h2>Forgot your password?</h2><p>Enter the email address of your account and we will send you a link to reset it.</p>
    <label className="f"><span>Email address</span><input name="email" type="email" required autoComplete="email"/></label>
    <button className="btn">Send reset link</button><p role="status">{msg}</p><Link to="/login">Back to login</Link></form>;
}
export function Reset() {
  const [q] = useSearchParams();
  const [msg,submit] = useSubmit(async d => {
    if (d.password !== d.confirm) throw new Error("Passwords do not match");
    await api("reset", { email:q.get("email"), token:q.get("token"), password:d.password });
    return "Your password has been updated. You can now log in.";
  });
  return <form className="panel authform" style={box} onSubmit={submit}><h2>Choose a new password</h2>
    <label className="f"><span>New password</span><PasswordInput name="password" required minLength="8" autoComplete="new-password" placeholder="At least 8 characters"/></label>
    <label className="f"><span>Confirm new password</span><PasswordInput name="confirm" required minLength="8" autoComplete="new-password"/></label>
    <button className="btn">Update password</button><p role="status">{msg}</p><Link to="/login">Go to login</Link></form>;
}
