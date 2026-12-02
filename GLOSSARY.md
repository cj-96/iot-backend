# IoT Telemetry

A learning project for ingesting, processing and querying readings emitted by devices.

## Language

**Device**:
A physical or simulated unit that emits telemetry, identified by a stable device ID.
_Avoid_: Sensor, thing, client

**Device ID**:
The stable identifier that uniquely names a device.
_Avoid_: Tenant ID, serial number

**Telemetry message**:
A message emitted by a device that carries a timestamp and one or more readings.
_Avoid_: Event, packet, payload

**Reading**:
A single measured value of a metric at a point in time.
_Avoid_: Sample, measurement, datapoint

**Metric**:
The name of a measurable quantity a device reports, such as temperature or humidity.
_Avoid_: Field, property
