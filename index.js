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
        usage: parseFloat(cpu.currentLoad.toFixed(2)),
        unit: "%"
      },
      ram: {
        total: parseFloat((mem.total / 1024 / 1024 / 1024).toFixed(2)),
        used: parseFloat((mem.active / 1024 / 1024 / 1024).toFixed(2)),
        free: parseFloat((mem.available / 1024 / 1024 / 1024).toFixed(2)),
        usage: parseFloat(((mem.active / mem.total) * 100).toFixed(2)),
        unit: {
          size: "GB",
          usage: "%"
        }
      },
      disks: realDisks.map(d => ({
        fs: d.fs,
        mount: d.mount,
        used: parseFloat((d.used / 1024 / 1024 / 1024).toFixed(2)),
        size: parseFloat((d.size / 1024 / 1024 / 1024).toFixed(2)),
        usage: parseFloat(((d.used / d.size) * 100).toFixed(2)),
        unit: {
          size: "GB",
          usage: "%"
        }
      }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, "0.0.0.0", () => console.log(`API running on port ${PORT}`));
