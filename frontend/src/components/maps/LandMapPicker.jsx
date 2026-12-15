import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { LocateFixed, Lock, MapPin } from 'lucide-react';

// Custom SVG Pin Icon agar bebas dari bug path asset Vite di semua lingkungan
export const createAgriMarkerIcon = () =>
  L.divIcon({
    className: 'agritrace-custom-pin',
    html: `<div style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;background:#059669;border:3px solid #ffffff;border-radius:9999px 9999px 9999px 4px;transform:rotate(-45deg);box-shadow:0 6px 14px rgba(6,78,59,0.38);">
      <div style="width:10px;height:10px;background:#ffffff;border-radius:9999px;"></div>
    </div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 34],
    popupAnchor: [0, -32],
  });

function MapClickHandler({ onSelectPosition, disabled }) {
  useMapEvents({
    click(e) {
      if (disabled) return;
      onSelectPosition(
        Number(e.latlng.lat.toFixed(6)),
        Number(e.latlng.lng.toFixed(6))
      );
    },
  });
  return null;
}

function MapViewSync({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (typeof lat === 'number' && !Number.isNaN(lat) && typeof lng === 'number' && !Number.isNaN(lng)) {
      map.setView([lat, lng], map.getZoom(), { animate: true });
    }
  }, [lat, lng, map]);
  return null;
}

export default function LandMapPicker({
  latitude,
  longitude,
  onChange,
  disabled = false,
}) {
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const markerRef = useRef(null);
  const markerIcon = useMemo(() => createAgriMarkerIcon(), []);

  const validLat =
    latitude !== '' && latitude !== null && !Number.isNaN(Number(latitude))
      ? Number(latitude)
      : -6.80345;
  const validLng =
    longitude !== '' && longitude !== null && !Number.isNaN(Number(longitude))
      ? Number(longitude)
      : 107.61824;

  const hasCoords =
    latitude !== '' &&
    longitude !== '' &&
    latitude !== null &&
    longitude !== null &&
    !Number.isNaN(Number(latitude)) &&
    !Number.isNaN(Number(longitude));

  const eventHandlers = useMemo(
    () => ({
      dragend() {
        if (disabled) return;
        const marker = markerRef.current;
        if (marker != null) {
          const pos = marker.getLatLng();
          onChange(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
        }
      },
    }),
    [onChange, disabled]
  );

  const handleDetectLocation = () => {
    setGeoError('');
    if (!navigator.geolocation) {
      setGeoError('Browser Anda tidak mendukung fitur deteksi lokasi GPS.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        onChange(
          Number(pos.coords.latitude.toFixed(6)),
          Number(pos.coords.longitude.toFixed(6))
        );
      },
      () => {
        setLocating(false);
        setGeoError(
          'Izin akses lokasi ditolak atau sinyal tidak tersedia. Silakan klik langsung pada peta.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs text-slate-600">
          <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            {disabled
              ? 'Koordinat dikunci karena lahan terikat QR Code aktif.'
              : 'Klik pada peta atau geser pin hijau untuk memilih lokasi kebun/lahan.'}
          </span>
        </div>

        {!disabled ? (
          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={locating}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold transition disabled:opacity-50"
          >
            <LocateFixed className="w-3.5 h-3.5" />
            {locating ? 'Mendeteksi GPS...' : 'Gunakan Lokasi Saya'}
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
            <Lock className="w-3.5 h-3.5" /> Terkunci
          </span>
        )}
      </div>

      {geoError && (
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          {geoError}
        </p>
      )}

      <div className="h-72 sm:h-80 w-full rounded-xl overflow-hidden border border-slate-300 shadow-inner">
        <MapContainer
          center={[validLat, validLng]}
          zoom={14}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onSelectPosition={onChange} disabled={disabled} />
          <MapViewSync lat={validLat} lng={validLng} />
          {hasCoords && (
            <Marker
              draggable={!disabled}
              eventHandlers={eventHandlers}
              position={[validLat, validLng]}
              ref={markerRef}
              icon={markerIcon}
            >
              <Popup>
                <div className="text-xs">
                  <p className="font-bold text-slate-800">Titik Lokasi Lahan</p>
                  <p className="text-slate-600 mt-0.5">
                    {validLat}, {validLng}
                  </p>
                </div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>
    </div>
  );
}
