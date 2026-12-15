import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { ExternalLink } from 'lucide-react';
import { createAgriMarkerIcon } from './LandMapPicker';
import { AREA_UNIT_LABELS } from '../../utils/constants';
import { formatNumber } from '../../utils/formatters';

export default function LandMapView({ land, heightClass = 'h-64 sm:h-72' }) {
  const markerIcon = useMemo(() => createAgriMarkerIcon(), []);

  if (!land || Number.isNaN(Number(land.latitude)) || Number.isNaN(Number(land.longitude))) {
    return null;
  }

  const lat = Number(land.latitude);
  const lng = Number(land.longitude);
  const osmUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`;

  return (
    <div className="space-y-2">
      <div className={`${heightClass} w-full rounded-xl overflow-hidden border border-slate-200 shadow-sm`}>
        <MapContainer
          center={[lat, lng]}
          zoom={14}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={[lat, lng]} icon={markerIcon}>
            <Popup>
              <div className="space-y-1 text-xs min-w-[180px]">
                <p className="font-bold text-emerald-800 text-sm">{land.name}</p>
                <p className="text-slate-600">{land.address}</p>
                <p className="text-slate-500">
                  Luas: {formatNumber(land.area)} {AREA_UNIT_LABELS[land.areaUnit] || land.areaUnit} •{' '}
                  {land.soilType}
                </p>
                <p className="font-mono text-[11px] text-slate-400">
                  {lat.toFixed(5)}, {lng.toFixed(5)}
                </p>
              </div>
            </Popup>
          </Marker>
        </MapContainer>
      </div>
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span className="font-mono">
          GPS: {lat.toFixed(6)}, {lng.toFixed(6)}
        </span>
        <a
          href={osmUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 font-semibold"
        >
          Buka Peta Penuh <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
