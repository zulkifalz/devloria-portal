// Student: daily attendance, daily work, weekly progress (8 weeks) and projects
import React, { useRef, useState } from "react";
import { api, useSubmit, readFile } from "../lib/api";
const todayStr = () => new Date().toLocaleDateString("en-CA", { timeZone:"Asia/Karachi" });
const WEEKS = [1,2,3,4,5,6,7,8];
function Upload({ r, reload, kind, week, taskId, label }) {
  const ref = useRef();
  const [msg,submit] = useSubmit(async d => {
    const file = d.file && d.file.size ? await readFile(d.file) : null;
    await api(`applications/${r._id}/works`, { kind, week: week || d.week, taskId, title:d.title, note:d.note, link:d.link, file });
    ref.current.reset(); reload(); return "Submitted successfully.";
  });
  return <form className="upf" ref={ref} onSubmit={submit}>
    {kind === "weekly" && !week && <select name="week" required defaultValue=""><option value="" disabled>Select week</option>{WEEKS.map(w => <option key={w} value={w}>Week {w}</option>)}</select>}
    {kind !== "daily" && <input name="title" placeholder={kind === "project" ? "Title *" : "Title (optional)"} required={kind === "project"}/>}
    <textarea name="note" rows="2" placeholder="What did you work on? Add notes here"/>
    <input name="link" placeholder="Link (optional), starting with https://"/>
    <input type="file" name="file"/><small>PDF, Word, PowerPoint, Excel, ZIP, TXT, CSV or images. Maximum 5 MB.</small>
    <button className="btn">{label}</button><span role="status">{msg}</span></form>;
}
function Items({ list }) {
  if (list.length === 0) return <p className="dim">Nothing submitted yet.</p>;
  return list.map(w => <div className="item" key={w._id}><b>{w.title}</b> <small>{w.date}</small>{w.note && <p>{w.note}</p>}
    {w.link && <p><a href={w.link} target="_blank" rel="noreferrer">Open link</a></p>}{w.fileUrl && <p><a href={w.fileUrl}>Download {w.fileName}</a></p>}
    {w.total > 0 && <p className="fb"><b>Marks:</b> {w.score}/{w.total}</p>}{w.feedback && <p className="fb"><b>Feedback:</b> {w.feedback}</p>}</div>);
}
export function Work({ r, reload }) {
  const [tab,setTab] = useState("Today"), [err,setErr] = useState(""), d = todayStr(), marked = r.attendance.some(a => a.date === d);
  const mark = () => api(`applications/${r._id}/attendance/today`, {}).then(reload).catch(e => setErr(e.message));
  const by = k => r.works.filter(w => w.kind === k);
  return <div className="workbox"><div className="pills">{["Today","Weekly progress","Projects and tasks"].map(t => <button key={t} className={tab===t?"on":""} onClick={()=>setTab(t)}>{t}</button>)}</div>
    {tab === "Today" && <div className="wsgrid"><div><h4>Daily attendance ({d})</h4>{marked ? <p className="okmsg">Your attendance is marked for today.</p> : <button className="btn" onClick={mark}>Mark my attendance</button>}<p>{err}</p>
        <h4 style={{marginTop:18}}>Recent daily work</h4><Items list={by("daily").slice(-5).reverse()}/></div>
      <div><h4>Submit today's work</h4><Upload r={r} reload={reload} kind="daily" label="Submit daily work"/></div></div>}
    {tab === "Weekly progress" && <div><div className="wk">{WEEKS.map(w => { const l = by("weekly").filter(x => x.week === w); return <div key={w} className={l.length ? "done" : ""}><h4>Week {w}</h4><p className="tag">{l.length ? "Submitted" : "Pending"}</p>{l.length > 0 && <Items list={l}/>}</div>; })}</div>
      <div className="panel" style={{marginTop:16}}><h4>Submit weekly progress</h4><Upload r={r} reload={reload} kind="weekly" label="Submit weekly progress"/></div></div>}
    {tab === "Projects and tasks" && <div><h4>Tasks assigned to you</h4>{r.tasks.length === 0 && <p className="dim">No tasks assigned yet. Your mentor will assign them here.</p>}
      {r.tasks.map(t => <details className="task" key={t._id}><summary>{t.title}{t.due && <small> (due {t.due})</small>}</summary><p>{t.description}</p>{t.fileUrl && <p><a href={t.fileUrl}>Download task file ({t.fileName})</a></p>}<Items list={by("project").filter(w => w.taskId === t._id)}/><Upload r={r} reload={reload} kind="project" taskId={t._id} label="Submit this task"/></details>)}
      <div className="panel" style={{marginTop:16}}><h4>Submit your own project</h4><Items list={by("project").filter(w => !w.taskId)}/><Upload r={r} reload={reload} kind="project" label="Submit project"/></div></div>}</div>;
}
