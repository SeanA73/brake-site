// PM2 process file for the VPS: pm2 start ecosystem.config.cjs && pm2 save
module.exports = {
  apps: [{ name: "brake-site", script: "node_modules/next/dist/bin/next", args: "start -p 3001", env: { NODE_ENV: "production" }, max_memory_restart: "600M" }],
};
