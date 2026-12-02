# Phase 1 notes: MQTT ingestion

Manual observations for the break-it loop in [project.md](project.md). Run the ingestor and simulator as described in the README, then record what actually happened.

## Setup

```bash
docker compose up -d emqx
npm run start:dev:ingestor
npm run simulate -- --devices 100
```

Done when the ingestor logs every valid reading from all 100 devices.

## Break it

1. **Disconnect mid-publish.** Stop the simulator with Ctrl+C during a run, restart it, and note whether the ingestor keeps logging cleanly.
   - Observation (2026-12-02): killed the simulator during three 100-device runs. The ingestor kept running and logged every published reading; no new errors appeared.

2. **QoS 1 duplicates.** Run `npm run simulate -- --devices 10 --qos 1` and watch for repeated readings.
   - Observation (2026-12-02): 5 devices at QoS 1 for ~6 seconds produced 30 accepted readings — exactly 5 devices × 6 publishes. No duplicates appeared on a local broker; a network interruption or a second session would be needed to trigger redelivery.
   - The ingestor subscribes at QoS 1 on purpose: MQTT delivers at the lower of publish and subscription QoS, so a QoS 0 subscription would downgrade QoS 1 publishes and hide the duplicates.

3. **Malformed JSON.** Publish bad payloads by hand:

   ```bash
   docker exec -it emqx emqx ctl pub 'devices/device-001/telemetry' 'not json'
   docker exec -it emqx emqx ctl pub 'devices/device-001/telemetry' '{"ts":"2026-12-02T10:15:30.000Z","temperature":23.4}'
   ```

   - Observation (2026-12-02): both messages were rejected with a warning containing the topic and reason; no accepted-reading log was produced. No retry, no DLQ.

## Notes

- Nest does not inject the MQTT context into an event handler's second parameter unless it is decorated with `@Ctx()`. Without it the handler saw `context === undefined` and threw for every message; the unit test initially missed this because it called the handler directly.
- The done-criteria run logged 400 valid readings from 100 devices over four publish intervals.

- The simulator duplicates the topic format as a literal (`devices/${id}/telemetry`) because it is a standalone `.mjs` script and cannot import the TypeScript helper from `libs/common` without a TS loader.
- Dedup, DLQ, and structured correlation IDs are deliberately deferred to later phases; duplicates are only observed here.
