/**
 * Fetch shortest road route from A to B using OSRM (Open Source Routing Machine).
 * Returns route distance in km and geometry as [lat, lng][] for drawing on the map.
 */
const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving';

export interface RouteResult {
  distanceKm: number;
  durationMinutes: number;
  coordinates: [number, number][]; // [lat, lng][] for Leaflet
}

export async function fetchRoute(
  startLng: number,
  startLat: number,
  endLng: number,
  endLat: number,
  signal?: AbortSignal
): Promise<RouteResult> {
  const coords = `${startLng},${startLat};${endLng},${endLat}`;
  const url = `${OSRM_BASE}/${coords}?overview=full&geometries=geojson`;

  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`Route failed: ${res.status}`);
  }

  const data = await res.json();
  if (data.code !== 'Ok' || !data.routes?.length) {
    throw new Error(data.message || 'No route found');
  }

  const route = data.routes[0];
  // OSRM geometry is GeoJSON: [lng, lat][] -> convert to [lat, lng][] for Leaflet
  const coordinates: [number, number][] = (route.geometry?.coordinates || []).map(
    ([lng, lat]: [number, number]) => [lat, lng]
  );

  return {
    distanceKm: route.distance / 1000,
    durationMinutes: Math.round(route.duration / 60),
    coordinates,
  };
}
