import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { LatLng } from '../../utils/routing';

const MAP_STYLE = 'https://tiles.openfreemap.org/styles/bright';

interface DriverMapProps {
  /** Current driver GPS position */
  driverPosition: LatLng | null;
  /** Waypoint 2 — Petani/pickup location */
  pickupPosition?: LatLng | null;
  /** Waypoint 3 — Buyer/destination */
  destinationPosition?: LatLng | null;
  /** Full combined route geometry from OSRM */
  routeGeometry?: GeoJSON.LineString | null;
  /** Which stage driver is in */
  status?: 'assigned' | 'picked_up';
  style?: React.CSSProperties;
  /** Labels for popups */
  farmerName?: string;
  buyerName?: string;
}

export function DriverMap({
  driverPosition,
  pickupPosition,
  destinationPosition,
  routeGeometry,
  status = 'assigned',
  style,
  farmerName = 'Petani',
  buyerName = 'Buyer',
}: DriverMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const driverMarkerRef = useRef<maplibregl.Marker | null>(null);
  const pickupMarkerRef = useRef<maplibregl.Marker | null>(null);
  const destinationMarkerRef = useRef<maplibregl.Marker | null>(null);
  const mapLoadedRef = useRef(false);

  // Initialize map
  useEffect(() => {
    if (!containerRef.current) return;

    const center: [number, number] = driverPosition
      ? [driverPosition.lng, driverPosition.lat]
      : pickupPosition
      ? [pickupPosition.lng, pickupPosition.lat]
      : [110.3695, -7.8014];

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE,
      center,
      zoom: 13,
      attributionControl: false,
    });

    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

    map.on('load', () => {
      mapLoadedRef.current = true;

      // Route layer — active segment highlighted
      map.addSource('route', {
        type: 'geojson',
        data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [] } },
      });

      // Background route (grey)
      map.addLayer({
        id: 'route-bg',
        type: 'line',
        source: 'route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#94a3b8', 'line-width': 5, 'line-opacity': 0.4 },
      });

      // Active route (blue gradient)
      map.addLayer({
        id: 'route-line',
        type: 'line',
        source: 'route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': status === 'assigned' ? '#f59e0b' : '#3b82f6',
          'line-width': 5,
          'line-opacity': 0.9,
          'line-dasharray': [1, 0],
        },
      });
    });

    mapRef.current = map;
    return () => {
      mapLoadedRef.current = false;
      map.remove();
      mapRef.current = null;
      driverMarkerRef.current = null;
      pickupMarkerRef.current = null;
      destinationMarkerRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Update route geometry
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const update = () => {
      const source = map.getSource('route') as maplibregl.GeoJSONSource | undefined;
      if (!source) return;
      if (routeGeometry) {
        source.setData({ type: 'Feature', properties: {}, geometry: routeGeometry });
        // Fit bounds
        const coords = routeGeometry.coordinates as [number, number][];
        if (coords.length >= 2) {
          const bounds = coords.reduce(
            (b, c) => b.extend(c as maplibregl.LngLatLike),
            new maplibregl.LngLatBounds(coords[0], coords[0])
          );
          map.fitBounds(bounds, { padding: 70, maxZoom: 14, duration: 1000 });
        }
      } else {
        source.setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [] } });
      }

      // Update line color based on status
      if (map.getLayer('route-line')) {
        map.setPaintProperty('route-line', 'line-color', status === 'assigned' ? '#f59e0b' : '#3b82f6');
      }
    };

    if (mapLoadedRef.current) {
      update();
    } else {
      mapRef.current?.once('load', update);
    }
  }, [routeGeometry, status]);

  // Driver marker (animated truck)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !driverPosition) return;

    const addOrMove = () => {
      if (!driverMarkerRef.current) {
        const el = document.createElement('div');
        el.style.cssText = `
          width:40px; height:40px; border-radius:50%;
          background:linear-gradient(135deg,#3b82f6,#1d4ed8);
          border:3px solid #fff;
          display:flex; align-items:center; justify-content:center;
          box-shadow:0 4px 12px rgba(59,130,246,0.6);
          font-size:18px; cursor:pointer;
          animation: driverPulse 2s ease-in-out infinite;
        `;
        el.innerHTML = '🚚';
        el.title = 'Driver';

        // Add CSS animation
        if (!document.getElementById('driver-marker-style')) {
          const style = document.createElement('style');
          style.id = 'driver-marker-style';
          style.textContent = `
            @keyframes driverPulse {
              0%,100% { box-shadow: 0 4px 12px rgba(59,130,246,0.6); transform: scale(1); }
              50% { box-shadow: 0 4px 20px rgba(59,130,246,0.9); transform: scale(1.08); }
            }
          `;
          document.head.appendChild(style);
        }

        driverMarkerRef.current = new maplibregl.Marker({ element: el })
          .setLngLat([driverPosition.lng, driverPosition.lat])
          .setPopup(new maplibregl.Popup({ offset: 25, closeButton: false }).setHTML('<b>Driver</b><br>Posisi saat ini'))
          .addTo(map);
      } else {
        driverMarkerRef.current.setLngLat([driverPosition.lng, driverPosition.lat]);
      }
    };

    if (mapLoadedRef.current) addOrMove();
    else map.once('load', addOrMove);
  }, [driverPosition]);

  // Petani/Pickup marker (green leaf)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !pickupPosition) return;

    const add = () => {
      if (pickupMarkerRef.current) return;
      const el = document.createElement('div');
      el.style.cssText = `
        width:36px; height:36px; border-radius:50%;
        background:linear-gradient(135deg,#059669,#047857);
        border:3px solid #fff;
        display:flex; align-items:center; justify-content:center;
        box-shadow:0 3px 10px rgba(5,150,105,0.5);
        font-size:16px; cursor:pointer;
        ${status === 'picked_up' ? 'opacity:0.5;' : ''}
      `;
      el.innerHTML = '🌱';
      el.title = farmerName;

      pickupMarkerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat([pickupPosition.lng, pickupPosition.lat])
        .setPopup(
          new maplibregl.Popup({ offset: 25, closeButton: false })
            .setHTML(`<b>📦 Pickup Petani</b><br>${farmerName}`)
        )
        .addTo(map);
    };

    if (mapLoadedRef.current) add();
    else map.once('load', add);
  }, [pickupPosition, status, farmerName]);

  // Buyer/Destination marker (red flag)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !destinationPosition) return;

    const add = () => {
      if (destinationMarkerRef.current) return;
      const el = document.createElement('div');
      el.style.cssText = `
        width:36px; height:36px; border-radius:50%;
        background:linear-gradient(135deg,#dc2626,#b91c1c);
        border:3px solid #fff;
        display:flex; align-items:center; justify-content:center;
        box-shadow:0 3px 10px rgba(220,38,38,0.5);
        font-size:16px; cursor:pointer;
      `;
      el.innerHTML = '🏁';
      el.title = buyerName;

      destinationMarkerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat([destinationPosition.lng, destinationPosition.lat])
        .setPopup(
          new maplibregl.Popup({ offset: 25, closeButton: false })
            .setHTML(`<b>🏁 Tujuan</b><br>${buyerName}`)
        )
        .addTo(map);
    };

    if (mapLoadedRef.current) add();
    else map.once('load', add);
  }, [destinationPosition, buyerName]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        borderRadius: 16,
        overflow: 'hidden',
        ...style,
      }}
    />
  );
}
