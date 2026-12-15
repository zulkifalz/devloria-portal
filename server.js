import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import path from "path";
import fs from "fs/promises";
import crypto from "crypto";
import { welcome, received, decided, notifyAdmin, send, esc, resetEmail } from "./mail.js";
import { tracks as seed } from "./src/data.js";
const { MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, APP_URL = "http://localhost:5173", PORT = 5000 } = process.env;
const { MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, APP_URL = "https://portal.devloria.com", PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error("MONGO_URI and JWT_SECRET must be set in .env");

const User = mongoose.model("User", new mongoose.Schema({ name:String, email:{type:String,unique:true}, password:String, phone:String, studentNo:{type:Number,unique:true,sparse:true}, googleId:String, resetHash:String, resetExp:Date, resetAt:Date, role:{type:String,default:"student"} }));
const App = mongoose.model("Application", new mongoose.Schema({
  user:{type:mongoose.Schema.Types.ObjectId,ref:"User"}, type:String, track:String, phone:String,
  university:String, city:String, mode:String, status:{type:String,default:"pending"}, feePaid:{type:Boolean,default:false}, fatherName:String, dob:String, address:String, qualification:String, field:String, semester:String, availability:String, photo:String, attendance:[{date:String,present:Boolean}], marks:[{title:String,score:Number,total:Number}], projects:[{title:String,link:String,note:String}], tasks:[{title:String,description:String,due:String,batch:String,fileName:String,fileUrl:String,at:{type:Date,default:Date.now}}], works:[{score:Number,total:Number,kind:String,week:Number,taskId:String,title:String,note:String,link:String,fileName:String,fileUrl:String,date:String,feedback:String,at:{type:Date,default:Date.now}}] },{timestamps:true}));

const Counter = mongoose.model("Counter", new mongoose.Schema({ _id:String, seq:Number }));
const ID_START = Number(process.env.STUDENT_ID_START ?? 3200);
async function nextStudentNo() {
  try { await Counter.updateOne({ _id:"student" }, { $setOnInsert:{ seq:ID_START } }, { upsert:true }); } catch (e) { if (e.code !== 11000) throw e; }
  return (await Counter.findOneAndUpdate({ _id:"student" }, { $inc:{ seq:1 } }, { new:true })).seq;
}
async function ensureNo(u) { if (u.role === "student" && !u.studentNo) { u.studentNo = await nextStudentNo(); await u.save(); } return u; }
const ROOT = import.meta.dirname, UPLOADS = process.env.UPLOAD_DIR || path.join(ROOT, "uploads");
const app = express();
app.use(express.json({ limit:"8mb" }));
const wrap = fn => (req,res) => fn(req,res).catch(e => { console.error(e); res.status(e.status || 500).json({error: e.status ? e.message : "Something went wrong. Please try again."}); });
const auth = (req,res,next) => { try { req.user = jwt.verify((req.headers.authorization||"").slice(7), JWT_SECRET); next(); } catch { res.status(401).json({error:"Please log in first"}); } };
const admin = (req,res,next) => req.user.role === "admin" ? next() : res.status(403).json({error:"Administrators only"});
const session = u => ({ name:u.name, role:u.role, studentNo:u.studentNo, token:jwt.sign({id:u.id,role:u.role}, JWT_SECRET, {expiresIn:"7d"}) });

app.post("/api/signup", wrap(async (req,res) => {
  const b = req.body, name = String(b.name||"").trim(), email = String(b.email||"").trim().toLowerCase(), phone = String(b.phone||"").replace(/[^\d+]/g,""), pass = String(b.password||"");
  const bad = m => res.status(400).json({error:m});
  if (b.website) return bad("Verification failed");
  if (!b.human) return bad("Please confirm that you are not a robot");
  if (name.length < 3 || !/^\S+@\S+\.\S+$/.test(email)) return bad("Please enter your full name and a valid email address");
  if (phone.replace(/\D/g,"").length < 10) return bad("Please enter a valid mobile number");
  if (pass.length < 8) return bad("Password must be at least 8 characters");
  if (pass !== String(b.confirm||"")) return bad("Passwords do not match");
  if (await User.findOne({email})) return bad("This email address is already registered");
  const u = await User.create({name,email,phone,password:await bcrypt.hash(pass,10)});
  await ensureNo(u); welcome(u); res.json(session(u));
}));
app.post("/api/login", wrap(async (req,res) => {
  const u = await User.findOne({email:String(req.body.email||"").trim().toLowerCase()});
  if (!u || !(await bcrypt.compare(String(req.body.password||""), u.password))) return res.status(400).json({error:"Incorrect email or password"});
  await ensureNo(u); res.json(session(u));
}));
const FIELDS = ["type","track","fatherName","dob","city","address","phone","qualification","university","field","semester","availability","mode"];
app.post("/api/applications", auth, wrap(async (req,res) => {
  const bad = m => res.status(400).json({error:m}), d = {};
  for (const k of FIELDS) { d[k] = String(req.body[k]||"").trim().slice(0,200); if (!d[k]) return bad("Please complete all required fields"); }
  if (!["course","internship"].includes(d.type)) return bad("Invalid program type");
  if (d.track === "Others") { const o = String(req.body.otherProgram||"").trim().slice(0,80); if (!o) return bad("Please specify the program you want"); d.track = "Other: " + o; }
  const photo = String(req.body.photo||"");
  if (!/^data:image\/(jpeg|png|webp);base64,/.test(photo) || photo.length > 700000) return bad("Please upload a clear photo (JPG or PNG)");
  if (await App.findOne({user:req.user.id,type:d.type,track:d.track})) return bad("You have already applied for this program");
  const a = await App.create({...d,photo,user:req.user.id}), u = await User.findById(req.user.id);
  received(u,a);
  notifyAdmin("New application: " + d.track, [`${u.name} (${u.email}) applied for ${d.track} (${d.type}).`, `Phone: ${d.phone}. University: ${d.university}. City: ${d.city}. Mode: ${d.mode}.`]);
  res.json({ok:true});
}));
app.get("/api/applications", auth, wrap(async (req,res) => {
  const q = req.user.role === "admin" ? {} : {user:req.user.id};
  res.json(await App.find(q).select("-photo").populate("user","name email phone studentNo").sort("-createdAt"));
}));
app.patch("/api/applications/:id", auth, admin, wrap(async (req,res) => {
  const status = String(req.body.status);
  if (!["pending","approved","rejected","completed"].includes(status)) return res.status(400).json({error:"Invalid status"});
  const a = await App.findByIdAndUpdate(req.params.id,{status},{new:true}).select("-photo").populate("user","name email studentNo");
  if (a) decided(a.user,a);
  res.json({ok:true});
}));
app.get("/api/applications/:id/photo", auth, wrap(async (req,res) => {
  const a = await App.findById(req.params.id).select("photo user");
  if (!a || (req.user.role !== "admin" && String(a.user) !== req.user.id)) return res.status(404).json({error:"Not found"});
  res.json({photo:a.photo||""});
}));
app.get("/api/me", auth, wrap(async (req,res) => {
  const u = await User.findById(req.user.id); if (!u) throw bad("Account not found");
  await ensureNo(u); res.json({ name:u.name, email:u.email, phone:u.phone, role:u.role, studentNo:u.studentNo });
}));
app.get("/api/stats", wrap(async (_req,res) => {
  const group = f => App.aggregate([{$group:{_id:"$"+f,n:{$sum:1}}},{$sort:{n:-1}},{$limit:8}]);
  res.json({ students:await User.countDocuments({role:"student"}), applications:await App.countDocuments(), completed:await App.countDocuments({status:"completed"}), doneCourses:await App.countDocuments({status:"completed",type:"course"}), doneInternships:await App.countDocuments({status:"completed",type:"internship"}), types:await group("type"), modes:await group("mode"), cities:await group("city"), tracks:await group("track"), universities:await group("university") });
}));
const Review = mongoose.model("Review", new mongoose.Schema({ user:{type:mongoose.Schema.Types.ObjectId,ref:"User"}, track:String, rating:Number, text:String, approved:{type:Boolean,default:false} },{timestamps:true}));
app.post("/api/reviews", auth, wrap(async (req,res) => {
  const text = String(req.body.text||"").trim().slice(0,500), track = String(req.body.track||""), rating = Math.min(5,Math.max(1,Number(req.body.rating)||5));
  if (text.length < 10 || !track) return res.status(400).json({error:"Please write at least 10 characters and select a program"});
  if (!(await App.findOne({user:req.user.id,status:"completed"}))) return res.status(403).json({error:"Only students who completed a course or internship can review"});
  await Review.create({user:req.user.id,track,rating,text}); res.json({ok:true});
}));
app.get("/api/reviews", wrap(async (_req,res) => res.json(await Review.find({approved:true}).populate("user","name").sort("-createdAt").limit(12))));
app.get("/api/reviews/all", auth, admin, wrap(async (_req,res) => res.json(await Review.find().populate("user","name").sort("-createdAt"))));
app.patch("/api/reviews/:id", auth, admin, wrap(async (req,res) => { await Review.findByIdAndUpdate(req.params.id,{approved:!!req.body.approved}); res.json({ok:true}); }));
const Program = mongoose.model("Program", new mongoose.Schema({ kind:String, name:String, about:String, outcome:String, skills:[String], fee:{type:Number,default:0}, duration:{type:String,default:"2 months"} }));
const pf = b => ({ kind:["course","internship"].includes(b.kind)?b.kind:"course", name:String(b.name||"").trim(), about:String(b.about||"").trim(), outcome:String(b.outcome||"").trim(), skills:String(b.skills||"").split(",").map(x=>x.trim()).filter(Boolean), fee:Math.max(0,Number(b.fee)||0), duration:String(b.duration||"2 months").trim() });
app.get("/api/programs", wrap(async (_q,res) => res.json(await Program.find().sort("name"))));
app.post("/api/programs", auth, admin, wrap(async (req,res) => { const d = pf(req.body); if (!d.name) return res.status(400).json({error:"Name is required"}); res.json(await Program.create(d)); }));
app.put("/api/programs/:id", auth, admin, wrap(async (req,res) => res.json(await Program.findByIdAndUpdate(req.params.id,pf(req.body),{new:true}))));
app.delete("/api/programs/:id", auth, admin, wrap(async (req,res) => { await Program.findByIdAndDelete(req.params.id); res.json({ok:true}); }));
app.patch("/api/applications/:id/fee", auth, admin, wrap(async (req,res) => { await App.findByIdAndUpdate(req.params.id,{feePaid:!!req.body.feePaid}); res.json({ok:true}); }));
app.post("/api/applications/:id/attendance", auth, admin, wrap(async (req,res) => { await App.findByIdAndUpdate(req.params.id,{$push:{attendance:{date:String(req.body.date),present:req.body.present===true||req.body.present==="true"}}}); res.json({ok:true}); }));
app.post("/api/applications/:id/marks", auth, admin, wrap(async (req,res) => { const score = Number(req.body.score), total = Number(req.body.total); if (!(total > 0) || score < 0) return res.status(400).json({error:"Invalid marks"}); await App.findByIdAndUpdate(req.params.id,{$push:{marks:{title:String(req.body.title).slice(0,80),score,total}}}); res.json({ok:true}); }));
app.post("/api/applications/:id/projects", auth, wrap(async (req,res) => {
  const link = String(req.body.link||"").trim();
  if (!/^https?:\/\//.test(link)) return res.status(400).json({error:"Link must start with http:// or https://"});
  const a = await App.findOne({_id:req.params.id,user:req.user.id,status:{$in:["approved","completed"]}});
  if (!a) return res.status(403).json({error:"Projects can be submitted after your application is approved"});
  a.projects.push({title:String(req.body.title||"").slice(0,80),link,note:String(req.body.note||"").slice(0,300)}); await a.save(); res.json({ok:true});
}));
const bad = m => Object.assign(new Error(m), { status:400 });
const today = () => new Date().toLocaleDateString("en-CA", { timeZone:"Asia/Karachi" });
const EXT = ["pdf","doc","docx","ppt","pptx","xls","xlsx","txt","csv","zip","rar","png","jpg","jpeg","webp"];
async function saveFile(f) {
  if (!f || !f.data) return null;
  const m = /^data:[^;]*;base64,(.+)$/s.exec(String(f.data)), ext = String(f.name||"").split(".").pop().toLowerCase();
  if (!m || !EXT.includes(ext)) throw bad("Allowed files: PDF, Word, PowerPoint, Excel, ZIP, TXT, CSV and images");
  const buf = Buffer.from(m[1], "base64");
  if (buf.length > 5*1024*1024) throw bad("Files must be 5 MB or smaller");
  await fs.mkdir(UPLOADS, { recursive:true });
  const name = crypto.randomBytes(12).toString("hex") + "." + ext;
  await fs.writeFile(path.join(UPLOADS, name), buf);
  return { fileName:String(f.name).slice(0,100), fileUrl:"/files/" + name };
}
const mine = req => App.findOne({ _id:req.params.id, user:req.user.id, status:{$in:["approved","completed"]} });
app.use("/files", express.static(UPLOADS, { setHeaders:r => { r.setHeader("Content-Disposition","attachment"); r.setHeader("X-Content-Type-Options","nosniff"); } }));
app.post("/api/applications/:id/attendance/today", auth, wrap(async (req,res) => {
  const a = await mine(req); if (!a) throw bad("Attendance can be marked after your application is approved");
  const d = today(); if (a.attendance.some(x => x.date === d)) throw bad("Today's attendance is already marked");
  a.attendance.push({ date:d, present:true }); await a.save(); res.json({ok:true});
}));
app.post("/api/applications/:id/works", auth, wrap(async (req,res) => {
  const a = await mine(req); if (!a) throw bad("You can submit work after your application is approved");
  const kind = String(req.body.kind||""), w = { kind, title:String(req.body.title||"").trim().slice(0,100), note:String(req.body.note||"").trim().slice(0,500), link:String(req.body.link||"").trim().slice(0,300), date:today() };
  if (!["project","weekly","daily"].includes(kind)) throw bad("Invalid submission type");
  if (kind === "weekly") { w.week = Number(req.body.week); if (!(w.week >= 1 && w.week <= 8)) throw bad("Please choose a week from 1 to 8"); }
  if (kind === "project" && req.body.taskId) w.taskId = String(req.body.taskId);
  if (w.link && !/^https?:\/\//.test(w.link)) throw bad("Links must start with http:// or https://");
  const f = await saveFile(req.body.file); if (f) Object.assign(w, f);
  if (!f && !w.note && !w.link) throw bad("Please add a note, a link or a file");
  if (!w.title) w.title = kind === "daily" ? "Daily work" : kind === "weekly" ? "Week " + w.week + " progress" : "Project";
  a.works.push(w); await a.save(); res.json({ok:true});
}));
app.post("/api/applications/:id/tasks", auth, admin, wrap(async (req,res) => {
  const title = String(req.body.title||"").trim().slice(0,100); if (!title) throw bad("Task title is required");
  const a = await App.findByIdAndUpdate(req.params.id, { $push:{ tasks:{ title, description:String(req.body.description||"").slice(0,1000), due:String(req.body.due||"") } } }).populate("user","name email");
  if (a) send(a.user.email, "New task assigned", "A new task has been assigned", `<p>Dear ${a.user.name},</p><p>A new task <b>${title}</b> has been assigned to you for ${a.track}. Please log in to your dashboard to view the instructions and submit your work.</p>`);
  res.json({ok:true});
}));
app.patch("/api/applications/:id/works/:wid", auth, admin, wrap(async (req,res) => {
  const set = { "works.$.feedback":String(req.body.feedback||"").slice(0,500) }, sc = req.body.score, tt = Number(req.body.total);
  if (sc !== "" && sc != null) { const v = Number(sc); if (!(tt > 0) || !(v >= 0 && v <= tt)) throw bad("Enter marks between 0 and the total"); set["works.$.score"] = v; set["works.$.total"] = tt; }
  await App.updateOne({ _id:req.params.id, "works._id":req.params.wid }, { $set:set }); res.json({ok:true});
}));
app.post("/api/tasks", auth, admin, wrap(async (req,res) => {
  const title = String(req.body.title||"").trim().slice(0,100), ids = Array.isArray(req.body.appIds) ? req.body.appIds.slice(0,500) : [];
  if (!title) throw bad("Task title is required"); if (!ids.length) throw bad("Select at least one student");
  const f = await saveFile(req.body.file), t = { title, description:String(req.body.description||"").slice(0,1000), due:String(req.body.due||""), batch:crypto.randomBytes(6).toString("hex"), at:new Date(), ...(f||{}) };
  await App.updateMany({ _id:{$in:ids}, status:"approved" }, { $push:{ tasks:t } });
  const apps = await App.find({ _id:{$in:ids}, status:"approved" }).select("track user").populate("user","name email");
  apps.forEach(a => send(a.user.email, "Task assigned: " + title, "A new task has been assigned", `<p>Dear ${esc(a.user.name)},</p><p>A new task, <b>${esc(title)}</b>, has been assigned to you for ${esc(a.track)}${t.due ? ", due " + esc(t.due) : ""}.</p><p>Please log in to your dashboard to read the instructions and submit your work.</p>`));
  res.json({count:apps.length});
}));
app.get("/api/works", auth, admin, wrap(async (_req,res) => {
  const apps = await App.find({"works.0":{$exists:true}}).select("-photo").populate("user","name email studentNo");
  const out = apps.flatMap(a => a.works.map(w => ({ _id:w._id, appId:a._id, student:a.user?.name, studentNo:a.user?.studentNo, email:a.user?.email, type:a.type, track:a.track, kind:w.kind, week:w.week, title:w.title, note:w.note, link:w.link, fileName:w.fileName, fileUrl:w.fileUrl, date:w.date, at:w.at, feedback:w.feedback, score:w.score, total:w.total, taskTitle:a.tasks.find(t => String(t._id) === w.taskId)?.title })));
  res.json(out.sort((x,y) => new Date(y.at) - new Date(x.at)));
}));
const sha = t => crypto.createHash("sha256").update(String(t)).digest("hex");
app.post("/api/forgot", wrap(async (req,res) => {
  const email = String(req.body.email||"").trim().toLowerCase(), u = await User.findOne({ email });
  if (u && (!u.resetAt || Date.now() - u.resetAt > 60000)) {
    const token = crypto.randomBytes(32).toString("hex");
    u.resetHash = sha(token); u.resetExp = new Date(Date.now() + 3600000); u.resetAt = new Date(); await u.save();
    resetEmail(u, `${APP_URL}/reset-password?token=${token}&email=${encodeURIComponent(email)}`);
  }
  res.json({ ok:true });
}));
app.post("/api/reset", wrap(async (req,res) => {
  const email = String(req.body.email||"").trim().toLowerCase(), pass = String(req.body.password||"");
  if (pass.length < 8) throw bad("Password must be at least 8 characters");
  const u = await User.findOne({ email, resetHash:sha(req.body.token), resetExp:{ $gt:new Date() } });
  if (!u) throw bad("This reset link is invalid or has expired. Please request a new one.");
  u.password = await bcrypt.hash(pass, 10); u.resetHash = undefined; u.resetExp = undefined; await u.save();
  res.json({ ok:true });
}));
app.post("/api/google", wrap(async (req,res) => {
  if (!GOOGLE_CLIENT_ID) throw bad("Google sign-in is not configured");
  const r = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(String(req.body.credential||""))), g = await r.json();
  if (!r.ok || g.aud !== GOOGLE_CLIENT_ID || g.email_verified !== "true" || !g.email) throw bad("Google sign-in failed. Please try again.");
  const email = g.email.toLowerCase(); let u = await User.findOne({ email });
  if (!u) { u = await User.create({ name:g.name || email.split("@")[0], email, googleId:g.sub, password:await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10) }); welcome(u); }
}));
app.use(express.static(path.join(ROOT, "dist")));
app.get("*", (_req,res) => res.sendFile(path.join(ROOT, "dist/index.html")));

// Start-up wrapped in an async function: Hostinger loads this file with require(),
// which cannot handle top-level await in an ES module.
async function start() {
  await mongoose.connect(MONGO_URI);
  if (!(await Program.countDocuments())) await Program.insertMany(["course","internship"].flatMap(kind => seed.map(t => ({kind,name:t.name,about:t.about,outcome:t.outcome,skills:t.skills}))));
  if (ADMIN_EMAIL && ADMIN_PASSWORD?.length >= 8 && !(await User.findOne({email:ADMIN_EMAIL.toLowerCase()})))
    await User.create({name:"Admin",email:ADMIN_EMAIL.toLowerCase(),role:"admin",password:await bcrypt.hash(ADMIN_PASSWORD,10)});
  app.listen(PORT, () => console.log("API: http://localhost:"+PORT));
}
start().catch(err => { console.error(err); process.exit(1); });