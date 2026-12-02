import { connect } from 'mqtt';

function parseArgs(argv) {
  const args = { devices: 10, interval: 2000, qos: 0 };

  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    const value = argv[++i];

    if (value === undefined || value.startsWith('--')) {
      throw new Error(`Missing value for ${flag}`);
    }

    if (flag === '--devices') {
      args.devices = Number(value);
    } else if (flag === '--interval') {
      args.interval = Number(value);
    } else if (flag === '--qos') {
      args.qos = Number(value);
    } else {
      throw new Error(`Unknown flag: ${flag}`);
    }
  }

  if (!Number.isInteger(args.devices) || args.devices < 1) {
    throw new Error('--devices must be a positive integer');
  }
  if (!Number.isInteger(args.interval) || args.interval < 1) {
    throw new Error('--interval must be a positive integer');
  }
  if (![0, 1, 2].includes(args.qos)) {
    throw new Error('--qos must be 0, 1 or 2');
  }

  return args;
}

function reading() {
  return {
    ts: new Date().toISOString(),
    temperature: Number((15 + Math.random() * 15).toFixed(2)),
    humidity: Number((30 + Math.random() * 40).toFixed(2)),
  };
}

const args = parseArgs(process.argv.slice(2));
const url = process.env.MQTT_URL ?? 'mqtt://localhost:1883';
const client = connect(url);

const deviceIds = Array.from({ length: args.devices }, (_, index) =>
  `device-${String(index + 1).padStart(3, '0')}`,
);

let shuttingDown = false;
let timer;

function publishReadings() {
  for (const deviceId of deviceIds) {
    client.publish(
      `devices/${deviceId}/telemetry`,
      JSON.stringify(reading()),
      { qos: args.qos },
    );
  }
}

function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  clearInterval(timer);
  client.end();
}

client.on('connect', () => {
  console.log(
    `Simulating ${args.devices} devices -> ${url} (qos ${args.qos}, every ${args.interval}ms)`,
  );
  publishReadings();
  timer = setInterval(publishReadings, args.interval);
});

client.on('error', (error) => {
  console.error(`MQTT error: ${error.message}`);
  shutdown();
  process.exitCode = 1;
});

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
