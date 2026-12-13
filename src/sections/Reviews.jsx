// Home: student reviews (stars) and review form
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, user, names, useSubmit } from "../lib/api";
import { Rv, Select } from "../components/Common";
function StarRating() {
  const [v,set] = useState(5), [h,setH] = useState(0), labels = ["","Poor","Fair","Good","Very good","Excellent"];
  return <div><input type="hidden" name="rating" value={v}/><div className="pick" onMouseLeave={()=>setH(0)}>{[1,2,3,4,5].map(n => <button type="button" key={n} aria-label={n+" stars"} className={n<=(h||v)?"on":""} onMouseEnter={()=>setH(n)} onClick={()=>set(n)}>★</button>)}<span>{labels[h||v]}</span></div></div>;
}
export function Reviews() {
  const [list,set] = useState([]);
  useEffect(() => { api("reviews").then(set).catch(()=>{}); }, []);
  const [msg,submit] = useSubmit(async d => { await api("reviews", d); return "Thank you! Your review has been received and will appear on the website soon."; });
  const avg = list.length ? (list.reduce((a,r)=>a+r.rating,0)/list.length).toFixed(1) : null;
  return <section id="reviews" className="wrap"><Rv><h2>What Our Students Say</h2>
    {avg && <p className="sub"><span className="star">★</span> {avg} out of 5 from {list.length} reviews</p>}
    {list.length === 0 ? <p className="sub">No reviews yet. Students who complete a program can share their experience here.</p>
      : <div className="rev">{list.map((r,i) => <div key={r._id} style={{animationDelay:i*0.12+"s"}}><p className="star">{"★".repeat(r.rating)}{"☆".repeat(5-r.rating)}</p><p>{r.text}</p><div className="who"><span>{(r.user?.name||"S")[0]}</span><p><b>{r.user?.name}</b><br/>{r.track}</p></div></div>)}</div>}
    {user() ? <form className="panel form" onSubmit={submit}><h3>Write a review</h3><Select name="track" options={names()}/><StarRating/><label>your review<textarea name="text" rows="4" minLength="10" maxLength="500" required/></label><button className="btn">Submit review</button><p role="status">{msg}</p></form>
      : <div className="panel form"><h3>Completed a program?</h3><p>Log in to share your experience.</p><Link className="btn" to="/login">Log in</Link></div>}</Rv></section>;
}
