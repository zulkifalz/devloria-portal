// Public defaults are zero. Real numbers come from the VITE_STATS environment variable.
const fromEnv = (() => { try { return JSON.parse(import.meta.env.VITE_STATS || "{}"); } catch { return {}; } })();

export const verified = {
  students: 0, applications: 0, coursesCompleted: 0, internshipsCompleted: 0,
  tracks: {}, universities: {}, cities: {}, modes: {}, types: {},
  ...fromEnv,
};