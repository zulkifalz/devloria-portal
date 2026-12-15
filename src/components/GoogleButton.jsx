// "Continue with Google" button. Hidden until VITE_GOOGLE_CLIENT_ID is set in .env
import React, { useEffect, useRef } from "react";
import { api } from "../lib/api";
const ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
export function GoogleButton({ onError }) {
  const ref = useRef();
  useEffect(() => {
    if (!ID) return;
    const init = () => {
      window.google.accounts.id.initialize({ client_id:ID, callback: async r => {
        try { const u = await api("google", { credential:r.credential }); localStorage.setItem("user", JSON.stringify(u)); window.location.href = u.role === "admin" ? "/admin" : "/dashboard"; } catch (e) { onError(e.message); }
      } });
      window.google.accounts.id.renderButton(ref.current, { theme:"outline", size:"large", width:320, text:"continue_with" });
    };
    if (window.google && window.google.accounts) init();
    else { const s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true; s.onload = init; document.head.appendChild(s); }
  }, []);
  if (!ID) return null;
  return <><div className="or"><span>or</span></div><div className="gbtn" ref={ref}></div></>;
}
