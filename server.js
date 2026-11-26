const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 8080;


app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const devices = {
    'SERVER-ROOM-01': {
        name: 'Server Room Node',
        temp: 28.5,
        hum: 46.0,
        fanOn: false,
        threshold: 31.0,
        history: []
    },
    'GREENHOUSE-02': {
        name: 'Smart Greenhouse Node',
        temp: 25.0,
        hum: 68.0,
        fanOn: false,
        threshold: 30.0,
        history: []
    },
    'WAREHOUSE-03': {
        name: 'Storage Warehouse Node',
        temp: 23.5,
        hum: 52.0,
        fanOn: false,
        threshold: 29.0,
        history: []
    }
};

setInterval(() => {
    const timestamp = new Date().toLocaleTimeString();

    Object.keys(devices).forEach((id) => {
        const dev = devices[id];
        const tempDelta = dev.fanOn ? -(Math.random() * 0.9) : (Math.random() * 1.5 - 0.6);

        dev.temp = parseFloat(Math.min(39, Math.max(18, dev.temp + tempDelta)).toFixed(1));
        dev.hum = parseFloat(Math.min(85, Math.max(30, dev.hum + (Math.random() * 2 - 1))).toFixed(1));

        dev.history.push({
            deviceId: id,
            temperature: dev.temp,
            humidity: dev.hum,
            fanStatus: dev.fanOn ? 'ON' : 'OFF',
            timestamp
        });

        if (dev.history.length > 15) {
            dev.history.shift();
        }
    });

    console.log(`[TELEMETRY SYNC @ ${timestamp}] ServerRoom: ${devices['SERVER-ROOM-01'].temp}°C | Greenhouse: ${devices['GREENHOUSE-02'].temp}°C | Warehouse: ${devices['WAREHOUSE-03'].temp}°C`);
}, 2000);

app.get('/api/dashboard/:deviceId', (req, res) => {
    const dev = devices[req.params.deviceId];
    if (!dev) return res.status(404).json({ error: 'Device not found' });

    const latest = dev.history[dev.history.length - 1] || {
        deviceId: req.params.deviceId,
        temperature: dev.temp,
        humidity: dev.hum,
        fanStatus: dev.fanOn ? 'ON' : 'OFF',
        timestamp: new Date().toLocaleTimeString()
    };

    res.json({
        deviceName: dev.name,
        latest,
        history: dev.history,
        control: {
            fanOn: dev.fanOn,
            threshold: dev.threshold
        }
    });
});

app.post('/api/control/:deviceId', (req, res) => {
    const dev = devices[req.params.deviceId];
    if (!dev) return res.status(404).json({ error: 'Device not found' });

    if (typeof req.body.fanOn === 'boolean') {
        dev.fanOn = req.body.fanOn;
    }
    console.log(`[ACTUATOR COMMAND] ${req.params.deviceId} Cooling Fan -> ${dev.fanOn ? 'ON' : 'OFF'}`);
    res.json({ success: true, fanOn: dev.fanOn });
});

app.listen(PORT, () => {
    console.log(`=========================================================`);
    console.log(`Upgraded IoT Monitor running at http://127.0.0.1:${PORT}`);
    console.log(`=========================================================`);
});
