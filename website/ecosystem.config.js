// PM2 config — keeps the landing alive and restarts it after server reboots
module.exports = {
  apps: [
    {
      name: 'donaluz',
      script: 'server.js',
      cwd: __dirname,
      env: { NODE_ENV: 'production', PORT: 3022, HOST: '127.0.0.1' },
      max_memory_restart: '200M',
    },
  ],
};
