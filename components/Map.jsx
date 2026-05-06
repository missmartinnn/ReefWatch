'use client';
import { useEffect, useState } from 'react';
// 1. ADD `useMap` TO YOUR IMPORT
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const customMarker = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// 2. NEW CAMERA CONTROLLER: This smoothly flies the map to the new coordinates
function MapCameraController({ activeSighting }) {
  const map = useMap();
  
  useEffect(() => {
    if (activeSighting && activeSighting.lat && activeSighting.lng) {
      // Add a tiny 100ms delay to allow Next.js/Leaflet DOM to settle
      setTimeout(() => {
        if (map) {
          map.flyTo([activeSighting.lat, activeSighting.lng], 16, {
            animate: true,
            duration: 1.5 
          });
        }
      }, 100);
    }
  }, [activeSighting, map]);

  return null;
}

// 3. UPDATE PROPS: Accept `activeSighting`
export default function Map({ sightings = [], activeSighting = null }) {
  const [mounted, setMounted] = useState(false);
  const center = [6.2292, -10.6747]; 

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-full w-full bg-slate-800 animate-pulse flex items-center justify-center text-yellow-400 font-bold uppercase tracking-widest">
        Booting Map Engine...
      </div>
    );
  }

  return (
    <div className="h-full w-full rounded-xl overflow-hidden border-4 border-slate-700 shadow-2xl relative z-0">
      <MapContainer 
        center={center} 
        zoom={15} 
        scrollWheelZoom={true} 
        style={{ height: "100%", width: "100%" }}
      >
        {/* 4. INSERT THE CAMERA CONTROLLER HERE */}
        <MapCameraController activeSighting={activeSighting} />

        <TileLayer
          attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          maxZoom={19}
        />
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
          maxZoom={19}
        />
        
        {sightings.map((sighting) => {
          if (isNaN(sighting.lat) || isNaN(sighting.lng) || sighting.lat === null) {
            return null; 
          }

          return (
            <Marker key={sighting.id} position={[sighting.lat, sighting.lng]} icon={customMarker}>
              <Popup className="font-bold">
                <span className="block text-lg">{sighting.species}</span>
                <span className="block text-sm text-slate-500">Status: {sighting.status}</span>
                <span className="block text-xs mt-1 text-slate-400">By: {sighting.observerEmail}</span>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}