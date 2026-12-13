// Reusable UI: counters, bar charts, rings, reveal animation, form select, program cards
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { tracks } from "../data";

export function Count({ to = 0 }) {
  const [n,set] = useState(0);
  useEffect(() => { let i = 0; const id = setInterval(() => { i++; set(Math.round(to*i/30)); if (i===30) clearInterval(id); }, 30); return () => clearInterval(id); }, [to]);
  return <b>{n}</b>;
}
export const Bars = ({ title, rows = [] }) => { const max = Math.max(1,...rows.map(r=>r.n)); return <div className="panel"><h3>{title}</h3>
  {rows.length === 0 && <p>The chart will appear after the first application.</p>}
  {rows.map(r => <div className="bar" key={r._id}><span>{r._id}</span><i style={{width:r.n/max*100+"%"}}/><em>{r.n}</em></div>)}</div>; };
export const Ring = ({ label, pct }) => <div className="ring"><svg viewBox="0 0 120 120"><circle className="bg" cx="60" cy="60" r="50"/><circle className="fg" cx="60" cy="60" r="50" strokeDasharray={`${pct*3.14} 400`}/></svg><b>{pct}%</b><span>{label}</span></div>;
export function Rv({ children, className = "" }) {
  const [on,set] = useState(false), ref = React.useRef();
  useEffect(() => { const o = new IntersectionObserver(([e]) => e.isIntersecting && set(true), {threshold:.15}); o.observe(ref.current); return () => o.disconnect(); }, []);
  return <div ref={ref} className={"rv "+(on?"on ":"")+className}>{children}</div>;
}
export const Select = ({ name, options, value }) => <label>{name}<select name={name} defaultValue={value||""} required><option value="" disabled>Select</option>{options.map(o => <option key={o}>{o}</option>)}</select></label>;
export const Kpi = ({ label, n }) => <div className="kpi"><Count to={n}/>{label}</div>;
export const COLORS = ["#2479de","#e8710a","#f2b705","#12b76a"];
export const Cards = ({ type }) => <div className="grid">{tracks.filter(t=>t.kind===type).map((t,i) => <Link className="card" style={{"--c":COLORS[i%4]}} key={t.slug} to={`/${type}/${t.slug}`}><div className="ico">{t.name[0]}</div><h3>{t.name}</h3><p>{t.about}</p><small>{t.fee>0?"PKR "+t.fee.toLocaleString()+" - ":""}View details</small></Link>)}</div>;
