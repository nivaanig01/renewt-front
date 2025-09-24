import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Custom marker icon setup to fix default icon issue in React-Leaflet/Webpack
const markerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.3/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const Map = ({ centers = [] }) => (
  <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: '400px', width: '100%' }}>
    <TileLayer
      attribution='&copy; OpenStreetMap contributors'
      url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
    />
    {Array.isArray(centers) && centers.map(center => {
      // MongoDB stores as [longitude, latitude] but Leaflet needs [latitude, longitude]
      const coords = center.location?.coordinates || [0, 0];
      return (
        <Marker 
          key={center._id || center.name}
          position={[coords[1], coords[0]]}
          icon={markerIcon}
        >
          <Popup>
            <strong>{center.name}</strong><br />
            {center.address}
          </Popup>
        </Marker>
      );
    })}
  </MapContainer>
);

export default Map;
