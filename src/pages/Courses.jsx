// /courses, /internships and the detail page of one program
import React from "react";
import { Link, useParams } from "react-router-dom";
import { tracks } from "../data";
import { Cards } from "../components/Common";

export const List = ({ type }) => <div className="wrap"><section><h2>{type === "course" ? "Courses" : "Internships"}</h2><p className="sub">2 months, online or onsite, with certificate.</p><Cards type={type}/></section></div>;
export function Detail({ type }) {
  const t = tracks.find(x => x.slug === useParams().slug);
  if (!t) return <section><h2>Page not found</h2></section>;
  return <div className="wrap"><section className="panel detail"><h1>{t.name} {type}</h1><p>{t.about}</p><p><b>Duration:</b> {t.duration}, online or onsite. <b>Fee:</b> {t.fee>0?"PKR "+t.fee.toLocaleString():"contact us"}. <b>You receive:</b> {type==="internship" ? "offer letter, completion letter and certificate." : "certificate of completion."}</p><p><b>Outcome:</b> {t.outcome}</p><h3>Skills covered</h3>
    <ul>{t.skills.map(k => <li key={k}>{k}</li>)}</ul><Link className="btn" to={`/apply?type=${type}&track=${t.name}`}>Apply Now</Link> <a href="https://www.devloria.com">Visit devloria.com</a></section></div>;
}
