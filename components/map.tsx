"use client";

import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLngExpression } from "leaflet";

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

function getMidpoint(coords: Coordinate[]): LatLngExpression {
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
  const log = Math.log10(n);
  return 5 + log * 4;
}

export default function Map({ coords }: MapProps) {
  const center = getMidpoint(coords);

  return (
    <div className="w-full h-[500px] bg-black rounded-xl overflow-hidden">
      <MapContainer
        {...({
          center,
          zoom: 4,
          minZoom: 3,
          maxBounds: [
            [24.0, -125.0],
            [50.0, -66.0],
          ],
          maxBoundsViscosity: 1.0,
          scrollWheelZoom: true,
          style: { height: "100%", width: "100%" },
        } as any)}
      >
        <TileLayer
          {...({
            url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            attribution: "&copy; OpenStreetMap contributors",
          } as any)}
        />

        {coords.map((point, i) => (
          <CircleMarker
            key={i}
            {...({
              center: [point.lat, point.lng],
              radius: getRadius(point.number_students),
              pathOptions: {
                color: "#0A4627",
                weight: 1,
                fillColor: "#3A8537",
                fillOpacity: 0.4,
              },
            } as any)}
          >
            <Popup>
              <div>
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/colleges/${point.college_id}`}
                >
                  <strong>{point.label}</strong>
                </a>
                <br />
                Course sections in market:{" "}
                {point.number_students ?? "Unknown"}
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
