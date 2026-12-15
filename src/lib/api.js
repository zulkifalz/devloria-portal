// Shared helpers: login user, API calls, programs loader, numbers helpers
import { useState } from "react";
import { tracks } from "../data";

export const user = () => JSON.parse(localStorage.getItem("user") || "null");
export async function api(url, body, method = body ? "POST" : "GET") {
  const r = await fetch("/api/"+url, { method, headers:{ "Content-Type":"application/json", Authorization:"Bearer "+(user()?.token||"") }, body:body && JSON.stringify(body) });
  const d = await r.json().catch(() => ({ error:"Unable to reach the server. Please try again." }));
  if (!r.ok) throw new Error(d.error); return d;
}
export const loadPrograms = () => api("programs").then(l => tracks.splice(0, tracks.length, ...l.map(p => ({...p, slug:p._id}))));
export const names = () => [...new Set(tracks.map(t => t.name))];
export const merge = (rows = [], base = {}) => { const o = {}; rows.forEach(r => { o[r._id] = r.n; }); Object.entries(base).forEach(([k,v]) => { o[k] = (o[k]||0) + v; }); return Object.entries(o).map(([_id,n]) => ({_id,n})).sort((a,b)=>b.n-a.n).slice(0,8); };
export const share = (rows = [], key) => { const t = rows.reduce((a,r)=>a+r.n,0) || 1; return Math.round(100*(rows.find(r=>r._id===key)?.n||0)/t); };
export const pct = (a,b) => b ? Math.round(100*a/b) : 0;
export function useSubmit(fn) {
  const [msg,set] = useState("");
  return [msg, async e => { e.preventDefault(); set("Wait..."); try { set(await fn(Object.fromEntries(new FormData(e.target)))); } catch(x) { set(x.message); } }];
}

export const phoneWa = p => { const d = String(p||"").replace(/\D/g,""); return d.startsWith("0") ? "92"+d.slice(1) : d; };
export const toDataUrl = (file, max = 480) => new Promise((resolve, reject) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { const k = Math.min(1, max/Math.max(img.width,img.height)), c = document.createElement("canvas"); c.width = img.width*k; c.height = img.height*k; c.getContext("2d").drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url); resolve(c.toDataURL("image/jpeg",0.82)); };
  img.onerror = () => reject(new Error("Please choose a valid image file"));
  img.src = url;
});

export const readFile = file => new Promise((resolve, reject) => {
  if (file.size > 5*1024*1024) return reject(new Error("Files must be 5 MB or smaller"));
  const fr = new FileReader();
  fr.onload = () => resolve({ name:file.name, data:fr.result });
  fr.onerror = () => reject(new Error("The file could not be read"));
  fr.readAsDataURL(file);
});

export const todayPk = () => new Date().toLocaleDateString("en-CA", { timeZone:"Asia/Karachi" });

export const fmtId = n => (n ? "DEV-" + n : "");
