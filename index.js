const express = require("express");
const si = require("systeminformation");

const app = express();
const PORT = 8889;

app.get("/api/stats", async (req, res) => {
  try {
    const cpu = await si.currentLoad();
    const mem = await si.mem();
    const disks = await si.fsSize();

    const realDisks = disks.filter(d =>
      !["overlay", "tmpfs", "shm"].includes(d.fs)
    );

    res.json({
      cpu: {
        usage: cpu.currentLoad.toFixed(2) + " %"
      },
      ram: {
        total: (mem.total / 1024 / 1024 / 1024).toFixed(2) + " GB",
        used: (mem.active / 1024 / 1024 / 1024).toFixed(2) + " GB",
        free: (mem.available / 1024 / 1024 / 1024).toFixed(2) + " GB",
        usage: ((mem.active / mem.total) * 100).toFixed(2) + " %"
      },
      disks: realDisks.map(d => ({
        fs: d.fs,
        mount: d.mount,
        used: (d.used / 1024 / 1024 / 1024).toFixed(2) + " GB",
        size: (d.size / 1024 / 1024 / 1024).toFixed(2) + " GB",
        usage: ((d.used / d.size) * 100).toFixed(2) + " %"
      }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, "0.0.0.0", () => console.log(`API running on port ${PORT}`));
