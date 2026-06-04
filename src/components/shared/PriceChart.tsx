import { useState, useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { formatPrice } from '../../config/constants';
import indonesiaProvinces from '../../config/indonesia-provinces.json';

interface PricePoint {
  label: string;
  price: number;
}

interface ProvinceData {
  name: string;
  price: number;
  change: number;
  demand: string;
  buyers: number;
}

interface PriceChartProps {
  commodityName: string;
  prices30days: PricePoint[];
  prices12months: PricePoint[];
  provincesData: ProvinceData[];
  onSelectProvince?: (prov: ProvinceData) => void;
  selectedProvince?: ProvinceData;
  showDropdown?: boolean;
  dropdownOptions?: string[];
  selectedOption?: string;
  onDropdownChange?: (val: string) => void;
}

export function PriceChart({
  commodityName,
  prices30days,
  prices12months,
  provincesData,
  onSelectProvince,
  selectedProvince: initialSelectedProvince,
  showDropdown = false,
  dropdownOptions = [],
  selectedOption = '',
  onDropdownChange,
}: PriceChartProps) {
  const [chartView, setChartView] = useState<'line' | 'map'>('line');
  const [timeframe, setTimeframe] = useState<'30days' | '12months'>('30days');
  const [hoveredPoint, setHoveredPoint] = useState<{ label: string; price: number; x: number; y: number } | null>(null);
  const [localSelectedProvince, setLocalSelectedProvince] = useState<ProvinceData>(initialSelectedProvince || provincesData[3] || provincesData[0]);
  const [mapTooltip, setMapTooltip] = useState<{ name: string; price: number; x: number; y: number } | null>(null);

  const activeProvince = initialSelectedProvince || localSelectedProvince;
  const selectProvince = (prov: ProvinceData) => {
    setLocalSelectedProvince(prov);
    if (onSelectProvince) {
      onSelectProvince(prov);
    }
  };

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  const matchProvince = (geojsonName: string) => {
    let cleanGeo = geojsonName.toUpperCase().replace(/KEP\./g, 'KEPULAUAN').trim();
    if (cleanGeo.includes('IRIAN JAYA') || cleanGeo.includes('PAPUA')) {
      cleanGeo = 'PAPUA';
    }
    return provincesData.find((p) => {
      const cleanP = p.name.toUpperCase().replace(/KEP\./g, 'KEPULAUAN').trim();
      return cleanP === cleanGeo || cleanGeo.includes(cleanP) || cleanP.includes(cleanGeo) || cleanP.includes('PAPUA') && cleanGeo.includes('PAPUA');
    });
  };

  // Get color for map choropleth (Green -> Lime -> Yellow -> Orange -> Red)
  const getMapColor = (price: number) => {
    const prices = provincesData.map((p) => p.price);
    const minPrice = Math.min(...prices, 10000);
    const maxPrice = Math.max(...prices, 45000);
    const range = maxPrice - minPrice || 1;
    const ratio = (price - minPrice) / range;
    
    if (ratio < 0.2) return '#22c55e'; // Green
    if (ratio < 0.4) return '#84cc16'; // Lime
    if (ratio < 0.6) return '#eab308'; // Yellow
    if (ratio < 0.8) return '#f97316'; // Orange
    return '#ef4444'; // Red
  };

  // Initialize and clean up MapLibre GL map
  useEffect(() => {
    if (chartView !== 'map' || !mapContainerRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: 'https://tiles.openfreemap.org/styles/bright',
      center: [118.0, -2.2], // Center of Indonesia
      zoom: 3.5,
      attributionControl: false,
    });

    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

    map.on('load', () => {
      const matchedFeatures = (indonesiaProvinces as any).features.map((feature: any) => {
        const provName = feature.properties.Propinsi || feature.properties.NAME_1 || '';
        const matched = matchProvince(provName);
        return {
          ...feature,
          properties: {
            ...feature.properties,
            price: matched ? matched.price : 0,
            change: matched ? matched.change : 0,
            demand: matched ? matched.demand : 'Sedang',
            buyers: matched ? matched.buyers : 0,
            name: matched ? matched.name : provName,
            color: matched ? getMapColor(matched.price) : '#e2e8f0',
          },
        };
      });

      map.addSource('provinces', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: matchedFeatures,
        },
      });

      // Fill Layer
      map.addLayer({
        id: 'provinces-fill',
        type: 'fill',
        source: 'provinces',
        paint: {
          'fill-color': ['get', 'color'],
          'fill-opacity': 0.75,
        },
      });

      // Hover Highlight Layer
      map.addLayer({
        id: 'provinces-highlight',
        type: 'fill',
        source: 'provinces',
        paint: {
          'fill-color': '#059669',
          'fill-opacity': 0.2,
        },
        filter: ['==', ['get', 'name'], ''],
      });

      // Outline Layer
      map.addLayer({
        id: 'provinces-outline',
        type: 'line',
        source: 'provinces',
        paint: {
          'line-color': '#ffffff',
          'line-width': 1.2,
        },
      });

      setMapLoaded(true);
    });

    map.on('mousemove', 'provinces-fill', (e) => {
      const feature = e.features?.[0];
      if (feature) {
        map.getCanvas().style.cursor = 'pointer';
        const name = feature.properties.name;
        const price = Number(feature.properties.price);

        map.setFilter('provinces-highlight', ['==', ['get', 'name'], name]);

        if (price > 0) {
          setMapTooltip({
            name,
            price,
            x: e.point.x,
            y: e.point.y,
          });
        } else {
          setMapTooltip(null);
        }
      }
    });

    map.on('mouseleave', 'provinces-fill', () => {
      map.getCanvas().style.cursor = '';
      map.setFilter('provinces-highlight', ['==', ['get', 'name'], '']);
      setMapTooltip(null);
    });

    map.on('click', 'provinces-fill', (e) => {
      const feature = e.features?.[0];
      if (feature && feature.properties.price > 0) {
        const props = feature.properties;
        selectProvince({
          name: props.name,
          price: Number(props.price),
          change: Number(props.change),
          demand: props.demand,
          buyers: Number(props.buyers),
        });
      }
    });

    mapRef.current = map;

    return () => {
      setMapLoaded(false);
      map.remove();
      mapRef.current = null;
      setMapTooltip(null);
    };
  }, [chartView]);

  // Update map source data when provincesData changes (dropdown switch)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    const source = map.getSource('provinces') as maplibregl.GeoJSONSource | undefined;
    if (!source) return;

    const matchedFeatures = (indonesiaProvinces as any).features.map((feature: any) => {
      const provName = feature.properties.Propinsi || feature.properties.NAME_1 || '';
      const matched = matchProvince(provName);
      return {
        ...feature,
        properties: {
          ...feature.properties,
          price: matched ? matched.price : 0,
          change: matched ? matched.change : 0,
          demand: matched ? matched.demand : 'Sedang',
          buyers: matched ? matched.buyers : 0,
          name: matched ? matched.name : provName,
          color: matched ? getMapColor(matched.price) : '#e2e8f0',
        },
      };
    });

    source.setData({
      type: 'FeatureCollection',
      features: matchedFeatures,
    });
  }, [provincesData, mapLoaded]);

  const lineData = timeframe === '30days' ? prices30days : prices12months;

  // SVG Chart Dimensions
  const svgWidth = 550;
  const svgHeight = 200;
  const paddingX = 40;
  const paddingY = 25;

  const prices = lineData.map((d) => d.price);
  const maxPrice = Math.max(...prices, 1000) * 1.05;
  const minPrice = Math.min(...prices, 0) * 0.95;
  const priceRange = maxPrice - minPrice || 1;

  // Generate SVG Points
  const points = lineData.map((d, i) => {
    const x = paddingX + (i / (lineData.length - 1)) * (svgWidth - 2 * paddingX);
    const y = svgHeight - paddingY - ((d.price - minPrice) / priceRange) * (svgHeight - 2 * paddingY);
    return { x, y, label: d.label, price: d.price };
  });

  // SVG path definitions
  let linePath = '';
  let fillPath = '';
  if (points.length > 0) {
    linePath = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map((p) => `L ${p.x} ${p.y}`).join(' ');
    fillPath = `${linePath} L ${points[points.length - 1].x} ${svgHeight - paddingY} L ${points[0].x} ${svgHeight - paddingY} Z`;
  }

  // Group provinces by Island category for beautiful tile layout
  const islands = [
    {
      name: 'Sumatera',
      items: provincesData.filter((p) =>
        ['Aceh', 'Sumatera Utara', 'Sumatera Barat', 'Riau', 'Jambi', 'Sumatera Selatan', 'Bengkulu', 'Lampung', 'Kep. Bangka Belitung', 'Kep. Riau'].includes(p.name)
      ),
    },
    {
      name: 'Jawa & Bali',
      items: provincesData.filter((p) =>
        ['DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'DI Yogyakarta', 'Jawa Timur', 'Banten', 'Bali'].includes(p.name)
      ),
    },
    {
      name: 'Kalimantan & Sulawesi',
      items: provincesData.filter((p) =>
        p.name.includes('Kalimantan') || p.name.includes('Sulawesi') || p.name === 'Gorontalo'
      ),
    },
    {
      name: 'Nusa Tenggara, Maluku & Papua',
      items: provincesData.filter((p) =>
        p.name.includes('Nusa Tenggara') || p.name.includes('Maluku') || p.name.includes('Papua')
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>
      {/* Header with Title and Selector */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text)' }}>
            <i className={`fas ${chartView === 'line' ? 'fa-chart-line' : 'fa-map-marked-alt'}`} style={{ color: 'var(--primary)' }} />
            Harga {commodityName}
          </h3>
          {showDropdown && onDropdownChange && (
            <select
              value={selectedOption}
              onChange={(e) => onDropdownChange(e.target.value)}
              style={{
                padding: '4px 10px',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--bg-card)',
                color: 'var(--text)',
                fontSize: 12,
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              {dropdownOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Dual View Toggles for Farmers */}
        <div style={{ display: 'flex', background: 'var(--bg)', borderRadius: 20, padding: 3, border: '1px solid var(--border)' }}>
          <button
            onClick={() => setChartView('line')}
            style={{
              padding: '4px 12px',
              borderRadius: 18,
              border: 'none',
              fontSize: 11,
              fontWeight: 700,
              cursor: 'pointer',
              background: chartView === 'line' ? 'var(--primary)' : 'transparent',
              color: chartView === 'line' ? '#fff' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              transition: 'all 0.15s ease',
            }}
          >
            📈 Grafik Perkembangan Harga
          </button>
          <button
            onClick={() => setChartView('map')}
            style={{
              padding: '4px 12px',
              borderRadius: 18,
              border: 'none',
              fontSize: 11,
              fontWeight: 700,
              cursor: 'pointer',
              background: chartView === 'map' ? 'var(--primary)' : 'transparent',
              color: chartView === 'map' ? '#fff' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              transition: 'all 0.15s ease',
            }}
          >
            🗺️ Peta Sebaran Wilayah
          </button>
        </div>
      </div>

      {/* Main View Area */}
      <div style={{ flex: 1, position: 'relative', minHeight: 220, display: 'flex', flexDirection: 'column' }}>
        {chartView === 'line' ? (
          /* ==================== LINE CHART VIEW ==================== */
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            {/* Timeframe sub-toggles */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 8, justifyContent: 'flex-end' }}>
              <button
                onClick={() => setTimeframe('30days')}
                style={{
                  padding: '3px 8px',
                  borderRadius: 6,
                  border: timeframe === '30days' ? 'none' : '1px solid var(--border)',
                  background: timeframe === '30days' ? 'rgba(5, 150, 105, 0.1)' : 'transparent',
                  color: timeframe === '30days' ? 'var(--primary)' : 'var(--text-muted)',
                  fontSize: 10,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Harian (30 Hari)
              </button>
              <button
                onClick={() => setTimeframe('12months')}
                style={{
                  padding: '3px 8px',
                  borderRadius: 6,
                  border: timeframe === '12months' ? 'none' : '1px solid var(--border)',
                  background: timeframe === '12months' ? 'rgba(5, 150, 105, 0.1)' : 'transparent',
                  color: timeframe === '12months' ? 'var(--primary)' : 'var(--text-muted)',
                  fontSize: 10,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Bulanan (12 Bulan)
              </button>
            </div>

            {/* SVG Visualizer */}
            <div style={{ flex: 1, position: 'relative' }}>
              <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                <defs>
                  <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Grid Lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((r, idx) => {
                  const y = paddingY + r * (svgHeight - 2 * paddingY);
                  const priceLabel = Math.round(maxPrice - r * priceRange);
                  return (
                    <g key={idx}>
                      <line
                        x1={paddingX}
                        y1={y}
                        x2={svgWidth - paddingX}
                        y2={y}
                        stroke="var(--border)"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={paddingX - 6}
                        y={y + 4}
                        fill="var(--text-muted)"
                        fontSize="9"
                        fontWeight="600"
                        textAnchor="end"
                      >
                        Rp {Math.round(priceLabel / 100) * 100 >= 1000 ? `${(priceLabel / 1000).toFixed(1)}k` : priceLabel}
                      </text>
                    </g>
                  );
                })}

                {/* X Axis Labels */}
                {points.length > 0 &&
                  [0, Math.floor(points.length / 4), Math.floor(points.length / 2), Math.floor((points.length * 3) / 4), points.length - 1].map((idx) => {
                    const p = points[idx];
                    if (!p) return null;
                    return (
                      <text
                        key={idx}
                        x={p.x}
                        y={svgHeight - paddingY + 14}
                        fill="var(--text-muted)"
                        fontSize="9"
                        fontWeight="600"
                        textAnchor="middle"
                      >
                        {p.label}
                      </text>
                    );
                  })}

                {/* Area Gradient */}
                {fillPath && <path d={fillPath} fill="url(#chart-gradient)" />}

                {/* Smooth Line */}
                {linePath && <path d={linePath} fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" />}

                {/* Interactive Points */}
                {points.map((p, idx) => (
                  <circle
                    key={idx}
                    cx={p.x}
                    cy={p.y}
                    r={hoveredPoint?.label === p.label ? 6 : 3.5}
                    fill={hoveredPoint?.label === p.label ? 'var(--primary)' : '#fff'}
                    stroke="var(--primary)"
                    strokeWidth={hoveredPoint?.label === p.label ? 2.5 : 1.5}
                    style={{ cursor: 'pointer', transition: 'r 0.1s ease' }}
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setHoveredPoint({
                        label: p.label,
                        price: p.price,
                        x: p.x,
                        y: p.y,
                      });
                    }}
                    onMouseLeave={() => setHoveredPoint(null)}
                  />
                ))}
              </svg>

              {/* Tooltip display */}
              {hoveredPoint && (
                <div
                  style={{
                    position: 'absolute',
                    left: `${(hoveredPoint.x / svgWidth) * 100}%`,
                    top: `${(hoveredPoint.y / svgHeight) * 100 - 25}%`,
                    transform: 'translate(-50%, -100%)',
                    background: 'rgba(15, 23, 42, 0.9)',
                    color: '#fff',
                    padding: '5px 9px',
                    borderRadius: 6,
                    fontSize: 10,
                    fontWeight: 700,
                    pointerEvents: 'none',
                    zIndex: 100,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <div style={{ opacity: 0.8, fontSize: 8, marginBottom: 1 }}>{hoveredPoint.label}</div>
                  <div>{formatPrice(hoveredPoint.price)}</div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ==================== MAP/SPATIAL CHART VIEW ==================== */
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, position: 'relative', marginBottom: 12 }}>
            <div
              ref={mapContainerRef}
              style={{
                width: '100%',
                flex: 1,
                minHeight: 280,
                borderRadius: 12,
                border: '1px solid var(--border)',
                overflow: 'hidden',
                position: 'relative'
              }}
            />

            {/* Custom React Tooltip Overlay */}
            {mapTooltip && (
              <div
                style={{
                  position: 'absolute',
                  left: mapTooltip.x + 12,
                  top: mapTooltip.y + 12,
                  background: 'rgba(15, 23, 42, 0.95)',
                  color: '#fff',
                  padding: '6px 10px',
                  borderRadius: 6,
                  fontSize: 10,
                  fontWeight: 700,
                  pointerEvents: 'none',
                  zIndex: 100,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  whiteSpace: 'nowrap',
                }}
              >
                <div style={{ color: '#10b981', fontSize: 11, fontWeight: 800 }}>📍 {mapTooltip.name}</div>
                <div style={{ marginTop: 2 }}>{formatPrice(mapTooltip.price)}/kg</div>
              </div>
            )}

            {/* Map Legend Overlay */}
            <div style={{
              position: 'absolute',
              bottom: 12,
              left: 12,
              background: 'rgba(255, 255, 255, 0.95)',
              padding: '6px 12px',
              borderRadius: 8,
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              fontSize: 10,
              display: 'flex',
              alignItems: 'center',
              zIndex: 10,
              border: '1px solid var(--border)',
              pointerEvents: 'none'
            }}>
              <span style={{ fontWeight: 700, marginRight: 8, color: '#1e293b' }}>Harga/kg</span>
              <span style={{ color: '#64748b', fontSize: 9 }}>
                Rp {Math.round(Math.min(...provincesData.map(p => p.price)) / 100) / 10}k
              </span>
              <div style={{
                width: 70,
                height: 5,
                borderRadius: 3,
                margin: '0 6px',
                background: 'linear-gradient(to right, #22c55e, #84cc16, #eab308, #f97316, #ef4444)'
              }} />
              <span style={{ color: '#64748b', fontSize: 9 }}>
                Rp {Math.round(Math.max(...provincesData.map(p => p.price)) / 100) / 10}k
              </span>
            </div>
          </div>
        )}

        {/* Selected Province Details Card */}
        <div
          style={{
            padding: '10px 14px',
            background: 'rgba(5, 150, 105, 0.03)',
            borderRadius: 8,
            border: '1.5px solid rgba(5, 150, 105, 0.1)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 4,
          }}
        >
          <div>
            <div style={{ fontSize: 8, color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', marginBottom: 1 }}>Wilayah Terpilih</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>
              📍 {activeProvince.name}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
              Permintaan: <strong style={{ color: 'var(--text)' }}>{activeProvince.demand}</strong> · Pengepul Aktif: {activeProvince.buyers}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--primary)' }}>
              {formatPrice(activeProvince.price)}
            </div>
            <div style={{ fontSize: 10, fontWeight: 700, color: activeProvince.change >= 0 ? '#059669' : '#dc2626' }}>
              {activeProvince.change >= 0 ? '▲' : '▼'} {Math.abs(activeProvince.change).toFixed(1)}% (Hari ini)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
