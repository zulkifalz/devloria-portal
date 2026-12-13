// Home: trust strip (registrations), top numbers, live statistics graphs
import React from "react";
import { verified } from "../config";
import { merge, share } from "../lib/api";
import { Count, Bars, Ring, Rv } from "../components/Common";
export const Trust = () => <div className="trust"><span>Registered with SECP</span><span>FBR</span><span>CDC</span><span>LLP</span><span>Certificates issued by Devloria Tech (Pvt) Ltd</span></div>;
export const Stats = ({ s }) => <div className="wrap"><div className="stats"><p><Count to={verified.students+(s.students||0)}/>Registered students</p><p><Count to={verified.applications+(s.applications||0)}/>Applications</p><p><Count to={verified.coursesCompleted+(s.doneCourses||0)}/>Courses completed</p><p><Count to={verified.internshipsCompleted+(s.doneInternships||0)}/>Internships completed</p></div></div>;
export const LiveStats = ({ s }) => <section className="wrap"><Rv><h2>Live Statistics</h2><p className="sub">Programs, universities and cities our students come from.</p>
  <div className="panel rings"><Ring label="Courses" pct={share(merge(s.types,verified.types),"course")}/><Ring label="Internships" pct={share(merge(s.types,verified.types),"internship")}/><Ring label="Online" pct={share(merge(s.modes,verified.modes),"Online")}/><Ring label="Onsite" pct={share(merge(s.modes,verified.modes),"Onsite")}/></div>
  <div className="two"><Bars title="Popular tracks" rows={merge(s.tracks,verified.tracks)}/><Bars title="Applications by university" rows={merge(s.universities,verified.universities)}/><Bars title="Applications by city" rows={merge(s.cities,verified.cities)}/></div></Rv></section>;
