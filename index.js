const express = require("express");
const si = require("systeminformation");

const app = express();
const PORT = 8889;

app.get("/api/stats", async (req, res) => {
  try {
    const cpu = await si.currentLoad();
    const mem = await si.mem();
    const disk = await si.fsSize();

    res.json({
      cpu: cpu.currentLoad.toFixed(2) + " %",
      ram: {
        total: (mem.total / 1024 / 1024 / 1024).toFixed(2) + " GB",
        used: (mem.active / 1024 / 1024 / 1024).toFixed(2) + " GB",
        free: (mem.available / 1024 / 1024 / 1024).toFixed(2) + " GB",
      },
      disk: disk.map(d => ({
        fs: d.fs,
        used: (d.used / 1024 / 1024 / 1024).toFixed(2) + " GB",
        size: (d.size / 1024 / 1024 / 1024).toFixed(2) + " GB",
      }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, "0.0.0.0", () => console.log(`API running on port ${PORT}`));