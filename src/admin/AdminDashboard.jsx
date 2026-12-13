// /admin: Overview, Internship students, Course students, Submissions, Assign task, Programs, Reviews
import React, { useEffect, useState } from "react";
import { api, todayPk } from "../lib/api";
import { Bars, Kpi } from "../components/Common";
import { StudentsTab } from "./StudentsTab";
import { Submissions } from "./Submissions";
import { AssignTask } from "./AssignTask";
import { ProgramsTab } from "./ProgramsTab";
const STATUS = ["pending","approved","rejected","completed"];
const TABS = ["Overview","Internship students","Course students","Submissions","Assign task","Programs","Reviews"];
export function AdminDashboard() {
  const [tab,setTab] = useState("Overview"), [rows,set] = useState([]), [revs,setRevs] = useState([]), [err,setErr] = useState(""), td = todayPk();
  const load = () => api("applications").then(set).catch(e => setErr(e.message));
  useEffect(() => { load(); api("reviews/all").then(setRevs).catch(()=>{}); }, []);
  const n = s => rows.filter(r => r.status === s).length, active = t => rows.filter(r => r.type === t && r.status === "approved").length;
  const tally = k => Object.entries(rows.reduce((a,r) => ({...a,[r[k]]:(a[r[k]]||0)+1}), {})).map(([_id,c]) => ({_id,n:c})).sort((a,b) => b.n-a.n).slice(0,8);
  const here = rows.filter(r => r.attendance.some(a => a.date === td && a.present)).length, toMark = rows.reduce((a,r) => a + r.works.filter(w => !(w.total > 0)).length, 0);
  const logout = () => { localStorage.removeItem("user"); window.location.href = "/admin/login"; };
  return <div className="admwrap"><aside><img src="/logo.png" alt="Devloria"/><p>Admin Panel</p>{TABS.map(t => <button key={t} className={tab===t?"on":""} onClick={()=>setTab(t)}>{t}{t==="Submissions" && toMark > 0 ? " ("+toMark+")" : ""}</button>)}<button onClick={logout}>Logout</button></aside>
    <div className="admmain"><p>{err}</p>
    {tab === "Overview" && <><h2>Overview</h2><div className="stats" style={{marginTop:20}}><Kpi label="Applications" n={rows.length}/><Kpi label="Pending review" n={n("pending")}/><Kpi label="Active interns" n={active("internship")}/><Kpi label="Active course students" n={active("course")}/></div>
      <div className="stats" style={{marginTop:16}}><Kpi label="Present today" n={here}/><Kpi label="Waiting for marks" n={toMark}/><Kpi label="Completed" n={n("completed")}/><Kpi label="Rejected" n={n("rejected")}/></div>
      <div className="two" style={{marginTop:24}}><Bars title="By status" rows={STATUS.map(s => ({_id:s,n:n(s)}))}/><Bars title="By program" rows={tally("track")}/><Bars title="By university" rows={tally("university")}/></div></>}
    {tab === "Internship students" && <StudentsTab rows={rows} type="internship" reload={load}/>}
    {tab === "Course students" && <StudentsTab rows={rows} type="course" reload={load}/>}
    {tab === "Submissions" && <Submissions/>}
    {tab === "Assign task" && <AssignTask rows={rows} reload={load}/>}
    {tab === "Programs" && <ProgramsTab/>}
    {tab === "Reviews" && <><h2>Reviews</h2>{revs.length === 0 && <p>No reviews submitted yet.</p>}{revs.map(r => <div className="panel" style={{marginTop:12}} key={r._id}><p className="star">{"★".repeat(r.rating)}</p><p>{r.text}</p><p><b>{r.user?.name}</b>, {r.track} <button className="link" onClick={()=>api("reviews/"+r._id,{approved:!r.approved},"PATCH").then(()=>api("reviews/all")).then(setRevs)}>{r.approved ? "Hide from website" : "Approve and show"}</button></p></div>)}</>}
    </div></div>;
}
