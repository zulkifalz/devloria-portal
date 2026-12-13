// Home: 2-month roadmap per track with roles
import React, { useState } from "react";
import { tracks } from "../data";
import { names } from "../lib/api";
import { roles } from "../content";
import { Rv } from "../components/Common";
export function Roadmap() {
  const list = names(), [sel,setSel] = useState(list[0]), t = tracks.find(x => x.name === sel) || { skills:[], outcome:"" }, h = Math.ceil(t.skills.length/2);
  return <section className="wrap"><Rv><h2>Your 2-Month Roadmap</h2><p className="sub">Pick a track to see what you learn each month. Opportunities depend on your effort and the market.</p>
    <div className="pills">{list.map(n => <button key={n} className={n===sel?"on":""} onClick={()=>setSel(n)}>{n}</button>)}</div>
    <div className="tl" key={sel}><div><h4>Month 1: Foundations</h4><p>{t.skills.slice(0,h).join(", ")}</p></div><div><h4>Month 2: Build</h4><p>{t.skills.slice(h).join(", ")}</p></div><div><h4>Final project</h4><p>{t.outcome}</p></div><div><h4>Roles to aim for</h4><p>{roles[sel] || "Entry-level and freelance work in this field"}</p></div></div></Rv></section>;
}
