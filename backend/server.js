import http from "http";
import app from "./src/app.js";
import { connectDB } from "./src/config/db.js";
import { env } from "./src/config/env.js";
import { initSocket } from "./src/socket/index.js";

const server = http.createServer(app);
initSocket(server);

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${env.port} is already in use. Stop the other process or change PORT in backend/.env.`);
    process.exit(1);
  }
  throw error;
});

connectDB()
  .then(() => {
    server.listen(env.port, () => {
      console.log(`SmartBite API running on port ${env.port}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start SmartBite API");
    console.error(error);
    process.exit(1);
  });
