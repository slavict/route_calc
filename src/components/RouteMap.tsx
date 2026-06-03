import { useEffect } from 'react';
import { MapContainer, TileLayer, useMapEvents, Polyline, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export interface Point {
  lat: number;
  lng: number;
}

export type RouteCoordinates = [number, number][]; // [lat, lng][]

interface RouteMapProps {
  startPoint: Point | null;
  endPoint: Point | null;
  routeCoordinates: RouteCoordinates | null;
  routeLoading?: boolean;
  editingPoint: 'start' | 'end';
  onPointSelect: (point: Point, isStart: boolean) => void;
}

function MapClickHandler({
  startPoint,
  endPoint,
  editingPoint,
  onPointSelect,
}: {
  startPoint: Point | null;
  endPoint: Point | null;
  editingPoint: 'start' | 'end';
  onPointSelect: (point: Point, isStart: boolean) => void;
}) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      if (!startPoint) {
        onPointSelect({ lat, lng }, true);
      } else if (!endPoint) {
        onPointSelect({ lat, lng }, false);
      } else {
        onPointSelect({ lat, lng }, editingPoint === 'start');
      }
    },
  });
  return null;
}

function MapBounds({
  startPoint,
  endPoint,
  routeCoordinates,
}: {
  startPoint: Point | null;
  endPoint: Point | null;
  routeCoordinates: RouteCoordinates | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (startPoint && endPoint) {
      const points = routeCoordinates?.length
        ? routeCoordinates
        : [startPoint, endPoint];
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
    }
  }, [map, startPoint, endPoint, routeCoordinates]);

  return null;
}

// Fix Leaflet default marker icons in Vite
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = defaultIcon;

export function RouteMap({
  startPoint,
  endPoint,
  routeCoordinates,
  routeLoading = false,
  editingPoint,
  onPointSelect,
}: RouteMapProps) {
  return (
    <MapContainer
      center={[40.7128, -74.006]}
      zoom={10}
      style={{ height: '100%', width: '100%', minHeight: 400, borderRadius: 8 }}
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapClickHandler
        startPoint={startPoint}
        endPoint={endPoint}
        editingPoint={editingPoint}
        onPointSelect={onPointSelect}
      />
      <MapBounds
        startPoint={startPoint}
        endPoint={endPoint}
        routeCoordinates={routeCoordinates}
      />

      {startPoint && (
        <CircleMarker
          center={[startPoint.lat, startPoint.lng]}
          radius={10}
          pathOptions={{
            color: '#2e7d32',
            fillColor: '#4caf50',
            fillOpacity: 1,
            weight: 2,
          }}
        />
      )}
      {endPoint && (
        <CircleMarker
          center={[endPoint.lat, endPoint.lng]}
          radius={10}
          pathOptions={{
            color: '#c62828',
            fillColor: '#ef5350',
            fillOpacity: 1,
            weight: 2,
          }}
        />
      )}
      {/* Road route path (shortest path finder) */}
      {startPoint && endPoint && routeCoordinates && routeCoordinates.length > 0 && (
        <Polyline
          positions={routeCoordinates}
          pathOptions={{
            color: '#1565c0',
            weight: 5,
            opacity: 0.9,
          }}
        />
      )}
      {/* Fallback straight line only while route is loading or if route fetch failed */}
      {startPoint && endPoint && !routeLoading && !routeCoordinates?.length && (
        <Polyline
          positions={[
            [startPoint.lat, startPoint.lng],
            [endPoint.lat, endPoint.lng],
          ]}
          pathOptions={{ color: '#9e9e9e', weight: 3, dashArray: '8, 8' }}
        />
      )}
    </MapContainer>
  );
}
