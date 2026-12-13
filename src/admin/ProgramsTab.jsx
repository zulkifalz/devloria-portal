// Admin: add, edit and delete courses and internships
import React, { useState } from "react";
import { tracks } from "../data";
import { api, loadPrograms } from "../lib/api";

export function ProgramsTab() {
  const [,bump] = useState(0), [edit,setEdit] = useState(null), [err,setErr] = useState("");
  const refresh = () => loadPrograms().then(()=>bump(x=>x+1));
  const save = ev => { ev.preventDefault(); const d = Object.fromEntries(new FormData(ev.target)); (edit?._id ? api("programs/"+edit._id,d,"PUT") : api("programs",d)).then(()=>{ setEdit(null); refresh(); }).catch(x=>setErr(x.message)); };
  const del = p => window.confirm("Delete "+p.name+"?") && api("programs/"+p._id,undefined,"DELETE").then(refresh).catch(x=>setErr(x.message));
  const e = edit || {};
  return <><h2>Courses and Internships</h2><p>{err}</p>
    <form key={e._id||"new"} className="panel form wide" onSubmit={save}><h3>{e._id?"Edit program":"Add program"}</h3>
      <label>kind<select name="kind" defaultValue={e.kind||"course"}><option>course</option><option>internship</option></select></label><label>name<input name="name" defaultValue={e.name} required/></label>
      <label>about<textarea name="about" defaultValue={e.about} rows="2"/></label><label>skills (comma separated)<input name="skills" defaultValue={(e.skills||[]).join(", ")}/></label><label>outcome<input name="outcome" defaultValue={e.outcome}/></label>
      <label>fee (PKR)<input name="fee" type="number" min="0" defaultValue={e.fee||0}/></label><label>duration<input name="duration" defaultValue={e.duration||"2 months"}/></label>
      <button className="btn">{e._id?"Save changes":"Add program"}</button>{e._id && <button type="button" className="link" onClick={()=>setEdit(null)}>Cancel</button>}</form>
    <div className="scroll"><table><thead><tr><th>Type</th><th>Name</th><th>Fee</th><th>Duration</th><th></th></tr></thead><tbody>{tracks.map(p => <tr key={p._id}><td>{p.kind}</td><td>{p.name}</td><td>{p.fee||"-"}</td><td>{p.duration}</td><td><button className="link" onClick={()=>{setEdit(p);window.scrollTo(0,0);}}>Edit</button> <button className="link" onClick={()=>del(p)}>Delete</button></td></tr>)}</tbody></table></div></>;
}
