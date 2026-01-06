# Phase 4: Frontend Evolution Changes

This document details the changes required in the React/MapLibre frontend to support the Scaling Phase.

## 1. Update Map Source (Vector Tiles)

Refactor the `Map` component to use a `vector` source instead of `geojson`.

```tsx
// src/components/map/Map.tsx

// ...
map.current.addSource("street-segments", {
  type: "vector",
  tiles: [`${window.location.origin}/api/tiles/{z}/{x}/{y}`],
  minzoom: 12,
  maxzoom: 20,
});
// ...
```

## 2. Universal Styling

Implement data-driven styling based on the `parking_rules` property in the vector tile. Since `parking_rules` is a complex JSON object, we might need to pre-process a `color_code` string in the SQL query (in Phase 3) to make styling easier on the client, OR use MapLibre expressions if the logic is simple.

**Approach**: Add a simplified `status_color` column to the MVT query in `03_vector_tiles.ts`.

```tsx
// Map Layer Style
map.current.addLayer({
  id: "streets-line",
  type: "line",
  source: "street-segments",
  "source-layer": "default", // Name matches ST_AsMVT param
  layout: {
    "line-join": "round",
    "line-cap": "round",
  },
  paint: {
    "line-width": ["interpolate", ["linear"], ["zoom"], 12, 2, 18, 8],
    "line-color": ["get", "status_color"], // Expecting hex string from MVT
  },
});
```

## 3. Interaction Handlers

Click events on vector tiles return features immediately without network requests.

```tsx
map.current.on("click", "streets-line", (e) => {
  const feature = e.features[0];
  const rules = JSON.parse(feature.properties.parking_rules); // If passed as string
  setSelectedSegment(rules);
});
```

## [NEW] ContributionComponent.tsx

A new component for the "Waze-like" reporting interface.

```tsx
export function ContributionButton() {
  return (
    <Button variant="fab" onClick={() => openCamera()}>
      <CameraIcon /> Report Sign
    </Button>
  );
}
```
