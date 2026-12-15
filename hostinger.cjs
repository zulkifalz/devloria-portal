// Hostinger CommonJS loader ke liye startup wrapper

import("./server.js")
  .then(() => {
    console.log("Devloria Portal started successfully!");
  })
  .catch((error) => {
    console.error("Devloria Portal startup failed:", error);
    process.exit(1);
  });