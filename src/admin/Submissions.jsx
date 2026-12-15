// Admin: every submitted file or note from every student, with marks and feedback
import React, { useEffect, useState } from "react";
import { api, fmtId } from "../lib/api";
import { WorkReview } from "./WorkReview";
export function Submissions() {
  const [list,set] = useState([]), [t,setT] = useState("all"), [k,setK] = useState("all"), [g,setG] = useState("all"), [q,setQ] = useState(""), [err,setErr] = useState("");
  const load = () => api("works").then(set).catch(e => setErr(e.message));
  useEffect(() => { load(); }, []);
  const shown = list.filter(w => (t === "all" || w.type === t) && (k === "all" || w.kind === k) && (g === "all" || (g === "ungraded" ? !(w.total > 0) : w.total > 0)) && (w.student + fmtId(w.studentNo) + w.track + w.title).toLowerCase().includes(q.toLowerCase()));
  return <><h2>Submissions ({shown.length})</h2><p>{err}</p>
    <div className="filters"><input placeholder="Search student, program or title" value={q} onChange={e=>setQ(e.target.value)}/>
      <select value={t} onChange={e=>setT(e.target.value)}><option value="all">Courses and internships</option><option value="course">Courses</option><option value="internship">Internships</option></select>
      <select value={k} onChange={e=>setK(e.target.value)}><option value="all">All types</option><option value="daily">Daily work</option><option value="weekly">Weekly progress</option><option value="project">Projects and tasks</option></select>
      <select value={g} onChange={e=>setG(e.target.value)}><option value="all">All</option><option value="ungraded">Waiting for marks</option><option value="graded">Marked</option></select></div>
    {shown.length === 0 && <p>No submissions match.</p>}
    {shown.map(w => <div className="panel" style={{marginTop:14}} key={w._id}><p><b>{w.student}</b> {fmtId(w.studentNo)} ({w.email}) | {w.track} ({w.type})</p><WorkReview appId={w.appId} w={w} reload={load}/></div>)}</>;
}
