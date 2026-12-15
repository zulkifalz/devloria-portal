// Admin: fee, attendance, marks and projects of one application
import React, { useEffect, useState } from "react";
import { api, phoneWa, fmtId } from "../lib/api";
import { WorkReview } from "./WorkReview";

export function Manage({ r, reload }) {
  const [err,setErr] = useState(""), [photo,setPhoto] = useState("");
  useEffect(() => { api(`applications/${r._id}/photo`).then(d => setPhoto(d.photo)).catch(()=>{}); }, [r._id]);
  const post = (path,e) => { e.preventDefault(); const f = e.target; api(`applications/${r._id}/${path}`, Object.fromEntries(new FormData(f))).then(()=>{ f.reset(); reload(); }).catch(x=>setErr(x.message)); };
  const pres = r.attendance.filter(a=>a.present).length;
  return <tr><td colSpan="8"><div className="panel manage"><p>{err}</p>
    <h4>Applicant details</h4><div className="dgrid">{photo && <img src={photo} alt="Applicant"/>}
      {[["Student ID",fmtId(r.user?.studentNo)],["Name",r.user?.name],["Email",r.user?.email],["Phone",r.phone],["Father's name",r.fatherName],["Date of birth",r.dob],["City",r.city],["Address",r.address],["Qualification",r.qualification],["University or college",r.university],["Field of study",r.field],["Semester",r.semester],["Availability",r.availability],["Mode",r.mode==="Online"?"Remote":"Onsite"]].map(([k,v]) => <div key={k}><b>{k}</b>{v||"-"}</div>)}</div>
    <p><a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/${phoneWa(r.phone)}?text=${encodeURIComponent("Assalam o Alaikum " + (r.user?.name||"") + ", this is Devloria Tech regarding your application for " + r.track + ".")}`}>Message on WhatsApp</a></p>
    <p><b>Fee:</b> {r.feePaid?"Paid":"Unpaid"} <button className="link" onClick={()=>api(`applications/${r._id}/fee`,{feePaid:!r.feePaid},"PATCH").then(reload)}>Mark {r.feePaid?"unpaid":"paid"}</button></p>
    <h4>Attendance ({pres}/{r.attendance.length})</h4><p>{r.attendance.map(a=>a.date+(a.present?" P":" A")).join(", ")||"No records"}</p>
    <form className="inl" onSubmit={e=>post("attendance",e)}><input type="date" name="date" required/><select name="present"><option value="true">Present</option><option value="false">Absent</option></select><button className="btn">Add</button></form>
    <h4>Marks</h4><p>{r.marks.map(m=>`${m.title}: ${m.score}/${m.total}`).join(", ")||"No marks"}</p>
    <form className="inl" onSubmit={e=>post("marks",e)}><input name="title" placeholder="Quiz or assignment" required/><input name="score" type="number" placeholder="Score" required/><input name="total" type="number" placeholder="Out of" required/><button className="btn">Add</button></form>
    <h4>Assigned tasks</h4>{r.tasks.length===0 && <p>No tasks assigned yet.</p>}{r.tasks.map(t => <p key={t._id}><b>{t.title}</b>{t.due && " (due " + t.due + ")"} {t.description}</p>)}
    <h4>Submitted work ({r.works.length})</h4>{r.works.length===0 && <p>No work submitted yet.</p>}{r.works.map(w => <WorkReview key={w._id} appId={r._id} w={w} reload={reload}/>)}</div></td></tr>;
}
