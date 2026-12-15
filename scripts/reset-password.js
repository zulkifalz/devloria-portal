// Emergency password reset from the terminal (works without email).
// Usage: node scripts/reset-password.js admin@example.com NewStrongPassword
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
const [email, pass] = process.argv.slice(2);
if (!email || !pass || pass.length < 8) { console.log("Usage: node scripts/reset-password.js email@example.com NewPassword (8+ characters)"); process.exit(1); }
await mongoose.connect(process.env.MONGO_URI);
const r = await mongoose.connection.collection("users").updateOne({ email: email.toLowerCase() }, { $set: { password: await bcrypt.hash(pass, 10) } });
console.log(r.matchedCount ? "Password updated." : "No user found with that email.");
await mongoose.disconnect();
