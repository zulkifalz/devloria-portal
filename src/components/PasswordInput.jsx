// Password field with a show/hide (eye) button
import React, { useState } from "react";
export function PasswordInput(props) {
  const [show,setShow] = useState(false);
  return <div className="pw"><input {...props} type={show ? "text" : "password"}/>
    <button type="button" className="eye" aria-label={show ? "Hide password" : "Show password"} onClick={()=>setShow(!show)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>{show && <path d="M3 3l18 18"/>}</svg></button></div>;
}
