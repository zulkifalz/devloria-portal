// Admin: one submitted work item with file, marks and feedback
import React, { useState } from "react";
import { api } from "../lib/api";
export function WorkReview({ appId, w, reload }) {
  const [fb,setFb] = useState(w.feedback || ""), [sc,setSc] = useState(w.score ?? ""), [tt,setTt] = useState(w.total || 10), [msg,setMsg] = useState("");
  const save = () => api(`applications/${appId}/works/${w._id}`, { feedback:fb, score:sc, total:tt }, "PATCH").then(() => { setMsg("Saved"); reload(); }).catch(e => setMsg(e.message));
  const label = w.kind === "weekly" ? "Week " + w.week : w.kind === "daily" ? "Daily work" : "Project";
  return <div className="item"><b>{label}: {w.title}</b> <small>{w.at ? new Date(w.at).toLocaleString() : w.date}</small>{w.taskTitle && <p>Task: {w.taskTitle}</p>}
    {w.note && <p>{w.note}</p>}{w.link && <p><a href={w.link} target="_blank" rel="noreferrer">Open link</a></p>}{w.fileUrl && <p><a href={w.fileUrl}>Download {w.fileName}</a></p>}
    <div className="inl"><input type="number" min="0" style={{width:80}} value={sc} onChange={e=>setSc(e.target.value)} placeholder="Marks"/>/<input type="number" min="1" style={{width:80}} value={tt} onChange={e=>setTt(e.target.value)}/>
      <input value={fb} onChange={e=>setFb(e.target.value)} placeholder="Feedback for the student"/><button className="btn" onClick={save}>Save</button><span>{msg}</span></div></div>;
}
