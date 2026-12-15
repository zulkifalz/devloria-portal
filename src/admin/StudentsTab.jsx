// Admin: list of students for one type (internship or course) with Manage panel
import React, { useState } from "react";
import { api, todayPk, fmtId } from "../lib/api";
import { Manage } from "./Manage";
const STATUS = ["pending","approved","rejected","completed"];
export function StudentsTab({ rows, type, reload }) {
  const [q,setQ] = useState(""), [f,setF] = useState("all"), [open,setOpen] = useState(null), [err,setErr] = useState(""), td = todayPk();
  const list = rows.filter(r => r.type === type && (f === "all" || r.status === f) && (r.user?.name + r.user?.email + fmtId(r.user?.studentNo) + r.track + r.university).toLowerCase().includes(q.toLowerCase()));
  const setStatus = (id,status) => api("applications/"+id, { status }, "PATCH").then(reload).catch(x => setErr(x.message));
  const csv = () => {
    const cell = x => `"${String(x ?? "").replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
    const lines = [["Student ID","Name","Email","Phone","Program","University","City","Mode","Status"], ...list.map(r => [fmtId(r.user?.studentNo),r.user?.name,r.user?.email,r.phone,r.track,r.university,r.city,r.mode,r.status])].map(l => l.map(cell).join(","));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type:"text/csv" })); a.download = type + "-students.csv"; a.click();
  };
  return <><h2>{type === "internship" ? "Internship students" : "Course students"} ({list.length})</h2><p>{err}</p>
    <div className="filters"><input placeholder="Search name, email, program, university" value={q} onChange={e=>setQ(e.target.value)}/><select value={f} onChange={e=>setF(e.target.value)}><option value="all">All statuses</option>{STATUS.map(s => <option key={s}>{s}</option>)}</select><button className="btn" onClick={csv}>Export CSV</button></div>
    <div className="scroll"><table><thead><tr><th>Student</th><th>Phone</th><th>Program</th><th>University</th><th>Today</th><th>Work</th><th>Status</th><th></th></tr></thead><tbody>
    {list.map(r => { const here = r.attendance.some(a => a.date === td && a.present), todo = r.works.filter(w => !(w.total > 0)).length;
      return <React.Fragment key={r._id}><tr><td>{r.user?.name}<br/><small>{fmtId(r.user?.studentNo)} {r.user?.email}</small></td><td>{r.phone}</td><td>{r.track}</td><td>{r.university}</td><td>{here ? "Present" : "-"}</td><td>{r.works.length}{todo > 0 && <small> ({todo} to mark)</small>}</td>
        <td><select value={r.status} onChange={e=>setStatus(r._id,e.target.value)}>{STATUS.map(s => <option key={s}>{s}</option>)}</select></td><td><button className="link" onClick={()=>setOpen(open === r._id ? null : r._id)}>{open === r._id ? "Close" : "Manage"}</button></td></tr>{open === r._id && <Manage r={r} reload={reload}/>}</React.Fragment>; })}</tbody></table></div></>;
}
