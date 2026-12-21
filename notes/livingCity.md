# Movement in the 1453 city

The shorelines and vessel forms follow the [harbour reconstruction](port.md). The individual craft, boatman and birds are interpretive details. Their presence and movements on the final morning are unknown.

## Field checks

1. In 1453, choose **West approach**. Look down at the street and walk toward the central gate. Six rock doves peck at the ground and take flight in staggered bursts. Wait nearby and they stay aloft. Back away several metres to see them settle again. There are smaller groups in the forecourt, market and Hippodrome.
2. Visit **Harbour of Theodosius** and **Golden Horn**. Look along the waterline for gulls alternately flapping and gliding, then follow the striped sail. From the quay, check that the foam remains on the water as the hull rises and rolls. Each crossing takes about 203 seconds to make a full circuit.
3. Enter the cathedral, switch eras and reopen the map. The 537 and present-day interiors retain the existing access restrictions.

## Maintenance

Run `node checks/livingCity.mjs` from the project directory. It samples the two water routes over a complete cycle and checks the interaction at all four feeding grounds. If static moorings move, update the clearance samples against `src/port.js`. The bird rigs use a single instanced draw per species and a pooled contact shadow. The two shores share one sailboat and one transparent wake. No animated geometry enters the cached city shadow maps or the walking collision index.
