// Home: "Find your track" quiz
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { quiz } from "../content";
import { Rv } from "../components/Common";
export function Quiz() {
  const [step,setStep] = useState(0), [votes,setVotes] = useState({});
  const win = Object.entries(votes).sort((a,b)=>b[1]-a[1])[0]?.[0];
  const pick = t => { setVotes({...votes,[t]:(votes[t]||0)+1}); setStep(step+1); };
  return <section className="wrap"><Rv><div className="panel quiz"><h2>Find Your Track</h2>
    {step < quiz.length ? <><p className="sub">Question {step+1} of {quiz.length}: {quiz[step].q}</p><div className="opts" key={step}>{quiz[step].a.map(([label,t]) => <button key={label} onClick={()=>pick(t)}>{label}</button>)}</div></>
    : <div className="res"><p className="sub">A great match for you:</p><h3>{win}</h3><Link className="btn" to={`/apply?type=course&track=${encodeURIComponent(win)}`}>Apply for {win}</Link> <button className="link" onClick={()=>{setStep(0);setVotes({});}}>Retake quiz</button></div>}</div></Rv></section>;
}
