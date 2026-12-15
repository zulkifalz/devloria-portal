// /dashboard: student view (choose a program, status, workspace after approval)
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { tracks } from "../data";
import { api, user, pct, useSubmit, fmtId } from "../lib/api";
import { Bars, Kpi } from "../components/Common";
import { Work } from "./Work";

function Badges({ r }) {
  const pres = r.attendance.filter(a=>a.present).length, sc = r.marks.reduce((a,m)=>a+m.score,0), tt = r.marks.reduce((a,m)=>a+m.total,0), b = [];
  if (r.attendance.length > 0 && pres === r.attendance.length) b.push("Perfect Attendance");
  if (tt > 0 && sc/tt >= 0.8) b.push("Top Scorer");
  if (r.works.some(w => w.kind === "project")) b.push("First Project Submitted");
  if ([1,2,3,4,5,6,7,8].every(k => r.works.some(w => w.kind === "weekly" && w.week === k))) b.push("All 8 Weekly Reports");
  if (r.status === "completed") b.push("Program Completed");
  return <div className="badges">{b.length ? b.map(x => <span key={x}>{x}</span>) : <span className="dim">Earn badges by attending, scoring and submitting projects</span>}</div>;
}
function Workspace({ r, reload }) {
  const pr = tracks.find(t => t.name === r.track && t.kind === r.type) || {}, pres = r.attendance.filter(a=>a.present).length, gw = r.works.filter(w => w.total > 0), sc = r.marks.reduce((a,m)=>a+m.score,0) + gw.reduce((a,w)=>a+w.score,0), tt = r.marks.reduce((a,m)=>a+m.total,0) + gw.reduce((a,w)=>a+w.total,0), i = r.status === "completed" ? 2 : 1;
  return <div className="panel ws"><h3>{r.track} ({r.type})</h3>
    <p>{r.mode === "Online" ? "Remote" : "Onsite"} | {pr.duration || "2 months"} | Fee: {pr.fee > 0 ? "PKR " + pr.fee.toLocaleString() : "to be confirmed"} ({r.feePaid ? "paid" : "unpaid"})</p>
    <div className="pbar">{["Applied","Approved","Completed"].map((x,k) => <span key={x} className={k<=i?"on":""}>{x}</span>)}</div>
    {pr.skills && <p style={{marginTop:14}}><b>Skills covered:</b> {pr.skills.join(", ")}</p>}{pr.outcome && <p><b>Final outcome:</b> {pr.outcome}</p>}
    <div className="wsgrid"><div><h4>Attendance: {pres}/{r.attendance.length} days ({pct(pres,r.attendance.length)}%)</h4><Bars title="" rows={[{_id:"Present",n:pres},{_id:"Absent",n:r.attendance.length-pres}]}/></div>
      <div><h4>Marks: {sc}/{tt} ({pct(sc,tt)}%)</h4>{r.marks.length + gw.length === 0 ? <p>No marks recorded yet.</p> : <ul>{r.marks.map((m,k)=><li key={k}>{m.title}: {m.score}/{m.total}</li>)}{gw.map(w=><li key={w._id}>{w.title}: {w.score}/{w.total}</li>)}</ul>}</div>
      <div><h4>Badges</h4><Badges r={r}/></div></div><Work r={r} reload={reload}/>
    {r.status === "completed" && <div className="panel review" style={{marginTop:18}}><p>Congratulations on completing your program! Share your experience with future students. <Link to="/#reviews">Write a review</Link></p></div>}</div>;
}
export function StudentDashboard() {
  const [rows,set] = useState([]), [err,setErr] = useState(""), [me,setMe] = useState(null);
  useEffect(() => { api("me").then(d => { setMe(d); localStorage.setItem("user", JSON.stringify({ ...user(), studentNo:d.studentNo })); }).catch(()=>{}); }, []);
  const load = () => api("applications").then(set).catch(e=>setErr(e.message));
  useEffect(() => { load(); }, []);
  const n = s => rows.filter(r=>r.status===s).length, pending = rows.filter(r => r.status === "approved").flatMap(r => r.tasks.filter(x => !r.works.some(w => w.taskId === x._id)).map(x => ({ ...x, track:r.track })));
  return <div className="wrap dash"><section><h2>Welcome, {user().name}</h2>{me?.studentNo && <p className="idtag">Student ID <b>{fmtId(me.studentNo)}</b></p>}<p className="sub">Your applications and learning progress in one place.</p><p>{err}</p>
    <div className="stats"><Kpi label="Applications" n={rows.length}/><Kpi label="Under review" n={n("pending")}/><Kpi label="Approved" n={n("approved")}/><Kpi label="Completed" n={n("completed")}/></div>
    {pending.length > 0 && <div className="banner"><b>You have {pending.length} pending task{pending.length > 1 ? "s" : ""}</b><ul>{pending.map(x => <li key={x._id}>{x.title} ({x.track}){x.due && ", due " + x.due}</li>)}</ul><p>Open your program below, then the "Projects and tasks" tab to read the instructions and submit.</p></div>}
    <div className="chooser"><Link to="/apply?type=course"><h3>Apply for a course</h3><p>Structured 2-month training with a certificate.</p></Link><Link to="/apply?type=internship"><h3>Apply for an internship</h3><p>Real project work with an offer letter and completion letter.</p></Link></div>
    {rows.map(r => r.status === "pending" ? <div className="panel" style={{marginTop:20}} key={r._id}><h3>{r.track} ({r.type})</h3><p>Your application is under review. We will email you as soon as a decision is made.</p><div className="pbar">{["Applied","Approved","Completed"].map((x,k)=><span key={x} className={k===0?"on":""}>{x}</span>)}</div></div>
      : r.status === "rejected" ? <div className="panel" style={{marginTop:20}} key={r._id}><h3>{r.track} ({r.type})</h3><p><b style={{color:"#d92d20"}}>We are unable to offer you a place this time.</b> You are welcome to apply again or contact info@devloria.com.</p></div>
      : <Workspace key={r._id} r={r} reload={load}/>)}</section></div>;
}
