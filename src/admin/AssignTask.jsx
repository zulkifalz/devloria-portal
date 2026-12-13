// Admin: create a task once, attach a file, choose which students receive it
import React, { useState } from "react";
import { tracks } from "../data";
import { api, readFile, names } from "../lib/api";
export function AssignTask({ rows, reload }) {
  const [type,setType] = useState("all"), [prog,setProg] = useState("all"), [pick,setPick] = useState({}), [msg,setMsg] = useState("");
  const eligible = rows.filter(r => r.status === "approved" && (type === "all" || r.type === type) && (prog === "all" || r.track === prog));
  const all = () => { const o = {}; eligible.forEach(r => { o[r._id] = true; }); setPick(o); };
  const submit = async e => {
    e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f)), ids = eligible.filter(r => pick[r._id]).map(r => r._id);
    if (ids.length === 0) return setMsg("Select at least one student");
    try { const file = d.file && d.file.size ? await readFile(d.file) : null; const res = await api("tasks", { title:d.title, description:d.description, due:d.due, file, appIds:ids }); setMsg(`Task assigned to ${res.count} student(s). They have been notified by email.`); f.reset(); setPick({}); reload(); } catch (x) { setMsg(x.message); }
  };
  const groups = {};
  rows.forEach(r => r.tasks.forEach(t => { const key = t.batch || t._id; if (!groups[key]) groups[key] = { title:t.title, due:t.due, at:t.at, total:0, done:0 }; groups[key].total++; if (r.works.some(w => w.taskId === t._id)) groups[key].done++; }));
  return <><h2>Assign a task</h2><p className="sub">Write the task once, attach a file if needed and choose who receives it.</p>
    <form className="panel" onSubmit={submit}><div className="fgrid"><label className="f"><span>Task title *</span><input name="title" required/></label><label className="f"><span>Due date</span><input name="due" type="date"/></label></div>
      <label className="f" style={{marginTop:14}}><span>Instructions</span><textarea name="description" rows="3"/></label><label className="f" style={{marginTop:14}}><span>Attach a file (optional, 5 MB maximum)</span><input type="file" name="file"/></label>
      <h4 style={{marginTop:18}}>Choose students ({Object.values(pick).filter(Boolean).length} selected)</h4>
      <div className="filters"><select value={type} onChange={e=>setType(e.target.value)}><option value="all">Courses and internships</option><option value="course">Courses only</option><option value="internship">Internships only</option></select>
        <select value={prog} onChange={e=>setProg(e.target.value)}><option value="all">All programs</option>{names().concat(tracks.filter(t => t.name.startsWith("Other")).map(t => t.name)).map(n => <option key={n}>{n}</option>)}</select><button type="button" className="btn" onClick={all}>Select all shown</button><button type="button" className="link" onClick={()=>setPick({})}>Clear</button></div>
      <div className="pick-list">{eligible.length === 0 && <p>No approved students match these filters.</p>}{eligible.map(r => <label key={r._id}><input type="checkbox" checked={!!pick[r._id]} onChange={()=>setPick({...pick,[r._id]:!pick[r._id]})}/>{r.user?.name} - {r.track} ({r.type})</label>)}</div>
      <button className="btn" style={{marginTop:16}}>Assign task</button><p role="status">{msg}</p></form>
    <h3 style={{marginTop:30}}>Recently assigned tasks</h3>{Object.keys(groups).length === 0 && <p>No tasks assigned yet.</p>}
    <div className="scroll"><table><thead><tr><th>Task</th><th>Due</th><th>Assigned</th><th>Submitted</th></tr></thead><tbody>{Object.values(groups).sort((a,b) => new Date(b.at||0) - new Date(a.at||0)).map((g,i) => <tr key={i}><td>{g.title}</td><td>{g.due || "-"}</td><td>{g.total}</td><td>{g.done}/{g.total}</td></tr>)}</tbody></table></div></>;
}
