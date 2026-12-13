// Home page: the order of sections is decided here. Move or remove lines to change the page.
import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Hero, Motivation } from "../sections/Hero";
import { Trust, Stats, LiveStats } from "../sections/Stats";
import { TechStrip, UniStrip, ProgramsSection, Why, Steps, Team, Faq, Cta } from "../sections/Info";
import { Roadmap } from "../sections/Roadmap";
import { Quiz } from "../sections/Quiz";
import { Reviews } from "../sections/Reviews";
export default function Home() {
  const [s,set] = useState({});
  useEffect(() => { api("stats").then(set).catch(()=>{}); }, []);
  return <><Hero/><Motivation/><Trust/><Stats s={s}/><Why/>
    <ProgramsSection type="course" title="Our Courses" sub="Hands-on training built around real projects."/>
    <TechStrip/><Roadmap/><Quiz/><Steps/><UniStrip/>
    <ProgramsSection type="internship" title="Internships" sub="Real projects, an offer letter and a completion letter."/>
    <LiveStats s={s}/><Reviews/><Team/><Faq/><Cta/></>;
}
