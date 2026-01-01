"use client";

import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export type Coordinate = {
  lat: number;
  lng: number;
  label: string;
  number_students?: number;
  college_id: number;
};

type MapProps = {
  coords: Coordinate[];
};

function getMidpoint(coords: Coordinate[]): [number, number] {
  if (coords.length === 0) {
    return [39.8283, -98.5795];
  }

  const { latSum, lngSum } = coords.reduce(
    (acc, c) => ({
      latSum: acc.latSum + c.lat,
      lngSum: acc.lngSum + c.lng,
    }),
    { latSum: 0, lngSum: 0 }
  );

  return [latSum / coords.length, lngSum / coords.length];
}

function getRadius(numStudents?: number) {
  const n = numStudents && numStudents > 0 ? numStudents : 10_000;

  const log = Math.log10(n); // 10k → 4
  const minRadius = 5;
  const scale = 4;

  return minRadius + log * scale;
}

export default function Map({ coords }: MapProps) {
  const center = getMidpoint(coords);

  return (
    <div className="w-[700px] h-[500px] bg-black">
      <MapContainer
        center={center}
        zoom={4}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {coords.map((point, i) => (
          <CircleMarker
            key={i}
            center={[point.lat, point.lng]}
            radius={getRadius(point.number_students)}
            pathOptions={{
              color: "#1e40af",
              weight: 1,
              fillColor: "#3b82f6",
              fillOpacity: 0.4,
            }}
          >
            <Popup>
              <div>
                <a target="_blank" href={`/colleges/${point?.college_id}`}>
                  <strong>{point.label}</strong>
                </a>
                <br />
                Students in course market: {point.number_students ?? "Unknown"}
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
