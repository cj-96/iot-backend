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
   - Observation (2026-12-04): rerun with the prescribed 10 devices at QoS 1 for ~6 seconds produced 30 accepted readings — exactly 10 devices × 3 publishes, with no repeated readings.
   - Interrupting an unacknowledged QoS 1 publish at 5 ms, 20 ms and 50 ms did not produce redelivery: the local broker acknowledged each publish before the connection was dropped.
   - Observation (2026-12-04): two sessions publishing the same telemetry message (identical timestamp and readings) at QoS 1 produced two accepted log entries for the same Device ID. This is the duplicate shape QoS 1 can produce at the subscriber; the ingestor logs both because dedup is deliberately deferred.

3. **Malformed JSON.** Publish bad payloads by hand:

   ```bash
   docker exec -it emqx emqx ctl pub 'devices/device-001/telemetry' 'not json'
   docker exec -it emqx emqx ctl pub 'devices/device-001/telemetry' '{"ts":"2026-12-02T10:15:30.000Z","temperature":23.4}'
   ```

   - Observation (2026-12-02): both messages were rejected with a warning containing the topic and reason; no accepted-reading log was produced. No retry, no DLQ.

## Learn checks (2026-12-04)

With the ingestor running against the local broker:

1. **Wildcards `+` and `#`.** A subscriber to `devices/#` received both `devices/device-001/telemetry` and `devices/device-001/other`. The ingestor subscribes to `devices/+/telemetry`, so the `other` topic was not delivered to it at all.
2. **QoS 0/1/2.** A QoS 2 subscriber received the telemetry message exactly once, and the ingestor accepted a QoS 2 publish — the broker delivers at the lower of publish and subscription QoS, which was 1 here.
3. **Retained messages.** A retained telemetry message published before subscribing was delivered once on subscribe and accepted by the ingestor. Clearing it with an empty retained payload produced a rejected warning because the empty body fails validation — expected.
4. **Last Will and Testament.** A client whose will was a valid telemetry message on `devices/lwt-demo/telemetry` dropped its connection without a DISCONNECT. The will was delivered once and accepted by the ingestor.
5. **Clean vs persistent sessions.** With `clean: false` and a graceful disconnect, a QoS 1 message published while offline was delivered once on reconnect (`sessionPresent=true`). With `clean: true`, the offline message was not delivered.

## Notes

- Nest does not inject the MQTT context into an event handler's second parameter unless it is decorated with `@Ctx()`. Without it the handler saw `context === undefined` and threw for every message; the unit test initially missed this because it called the handler directly.
- The done-criteria run logged 400 valid readings from 100 devices over four publish intervals.

- The simulator duplicates the topic format as a literal (`devices/${id}/telemetry`) because it is a standalone `.mjs` script and cannot import the TypeScript helper from `libs/common` without a TS loader.
- Dedup, DLQ, and structured correlation IDs are deliberately deferred to later phases; duplicates are only observed here.
