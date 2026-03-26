import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Anchor, Plane, Briefcase, Truck, Mountain, Activity, ShieldAlert } from 'lucide-react';
import { renderToStaticMarkup } from 'react-dom/server';

import { RiskPoint, ReadinessLevel, CustomsCenter } from '../types';
import { CUSTOMS_CENTERS } from '../constants';

// Fix for default marker icons in Leaflet with Webpack/Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const CATEGORY_COLORS: Record<string, string> = {
  'Sea': '#3b82f6', // blue
  'Air': '#f97316', // orange
  'Passengers': '#a855f7', // purple
  'Land': '#10b981', // emerald
  'Hatta': '#ef4444', // red
};

const CATEGORY_ICONS: Record<string, any> = {
  'Sea': Anchor,
  'Air': Plane,
  'Passengers': Briefcase,
  'Land': Truck,
  'Hatta': Mountain,
};

const createCustomIcon = (category: string, isAffected = false, colorOverride?: string) => {
  const IconComponent = CATEGORY_ICONS[category] || Anchor;
  const color = colorOverride || (isAffected ? '#ef4444' : CATEGORY_COLORS[category] || '#64748b');
  
  const iconHtml = renderToStaticMarkup(
    <div className={isAffected ? 'animate-pulse' : ''} style={{ 
      backgroundColor: color, 
      width: '32px', 
      height: '32px', 
      borderRadius: '50%', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      border: isAffected ? '3px solid #ef4444' : '2px solid white',
      boxShadow: isAffected ? '0 0 15px #ef4444' : '0 0 10px rgba(0,0,0,0.5)',
      color: 'white',
      position: 'relative'
    }}>
      <IconComponent size={18} />
      {isAffected && (
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border border-white" />
      )}
    </div>
  );

  return L.divIcon({
    html: iconHtml,
    className: 'custom-leaflet-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
};

// Simulated shipment routes (from entry points to inland centers)
const ROUTES = [
  { from: 'jebel_ali', to: 'ducamz', color: '#3b82f6' },
  { from: 'jebel_ali', to: 'dry_port', color: '#3b82f6' },
  { from: 'jebel_ali', to: 'logistics_city', color: '#3b82f6' },
  { from: 'cargo_village', to: 'ducamz', color: '#f97316' },
  { from: 'cargo_village', to: 'dry_port', color: '#f97316' },
  { from: 'port_rashid', to: 'dry_port', color: '#3b82f6' },
  { from: 'port_rashid', to: 'ducamz', color: '#3b82f6' },
  { from: 'hatta', to: 'dry_port', color: '#ef4444' },
  { from: 'hatta', to: 'ducamz', color: '#ef4444' },
  { from: 'al_maktoum_air', to: 'logistics_city', color: '#f97316' },
  { from: 'airport_freezone', to: 'cargo_village', color: '#f97316' },
  { from: 'dmcc', to: 'jebel_ali', color: '#f97316' },
  
  // Emergency / Diverted Routes (Customs Notice 03/2026 & 04/2026)
  { from: 'khorfakkan', to: 'jebel_ali', color: '#ef4444', dashArray: '5, 10', isEmergency: true },
  { from: 'fujairah', to: 'jebel_ali', color: '#ef4444', dashArray: '5, 10', isEmergency: true },
  { from: 'oman_border', to: 'hatta', color: '#ef4444', dashArray: '5, 10', isEmergency: true },
  { from: 'hatta', to: 'jebel_ali', color: '#ef4444', dashArray: '5, 10', isEmergency: true },
  { from: 'hatta', to: 'cargo_village', color: '#ef4444', dashArray: '5, 10', isEmergency: true },
];

// Component to handle map bounds and dark mode tiles
function MapController() {
  const map = useMap();
  
  useEffect(() => {
    // Add a dark filter to the map tiles using CSS
    const tiles = document.querySelector('.leaflet-tile-pane') as HTMLElement;
    if (tiles) {
      tiles.style.filter = 'invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%)';
    }
    
    // Fit bounds to show all centers
    const bounds = L.latLngBounds((CUSTOMS_CENTERS as any).map((c: any) => [c.lat, c.lng]));
    map.fitBounds(bounds, { padding: [50, 50] });
  }, [map]);

  return null;
}

// Animated Route Component
function AnimatedRoute({ from, to, color, dashArray, weight = 3, opacity = 0.6 }: { 
  from: string, 
  to: string, 
  color: string, 
  dashArray?: string,
  weight?: number,
  opacity?: number
}) {
  const fromCenter = (CUSTOMS_CENTERS as any).find((c: any) => c.id === from);
  const toCenter = (CUSTOMS_CENTERS as any).find((c: any) => c.id === to);
  
  const [dashOffset, setDashOffset] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setDashOffset(prev => (prev - 1) % 100);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  if (!fromCenter || !toCenter) return null;

  const positions = React.useMemo<[number, number][]>(() => [
    [fromCenter.lat, fromCenter.lng],
    [
      (fromCenter.lat + toCenter.lat) / 2 + (Math.random() * 0.02 - 0.01),
      (fromCenter.lng + toCenter.lng) / 2 + (Math.random() * 0.02 - 0.01)
    ],
    [toCenter.lat, toCenter.lng]
  ], [fromCenter, toCenter]);

  return (
    <Polyline 
      positions={positions} 
      pathOptions={{ 
        color: color, 
        weight: weight, 
        opacity: opacity,
        dashArray: dashArray || '10, 10',
        dashOffset: `${dashOffset}`
      }} 
    />
  );
}

export default function DubaiMap({ lang, selectedRiskPoint, onClearSelection }: { 
  lang: 'en' | 'ar', 
  selectedRiskPoint?: RiskPoint | null,
  onClearSelection?: () => void
}) {
  const directAffected = selectedRiskPoint?.affectedCenters || [];
  
  const getIndirectlyAffected = (directIds: string[] = []) => {
    const indirect = new Set<string>();
    directIds.forEach(id => {
      ROUTES.forEach(route => {
        if (route.from === id) indirect.add(route.to);
      });
    });
    return Array.from(indirect).filter(id => !directIds.includes(id));
  };

  const indirectAffected = getIndirectlyAffected(directAffected);
  const allAffected = [...directAffected, ...indirectAffected];
  
  return (
    <div className="w-full h-full relative rounded-2xl overflow-hidden border border-white/10">
      <MapContainer 
        center={[25.1, 55.2]} 
        zoom={10} 
        style={{ height: '100%', width: '100%', background: '#0a0a0a' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        <MapController />
        
        {ROUTES.map((route, idx) => {
          const isAffected = allAffected.includes(route.from) || allAffected.includes(route.to);
          const routeColor = isAffected ? '#ef4444' : route.color;
          const routeWeight = isAffected ? 5 : 3;
          const routeOpacity = selectedRiskPoint ? (isAffected ? 1 : 0.1) : 0.6;

          return (
            <AnimatedRoute 
              key={idx} 
              from={route.from} 
              to={route.to} 
              color={routeColor} 
              weight={routeWeight}
              opacity={routeOpacity}
              dashArray={(route as any).dashArray} 
            />
          );
        })}

        {(CUSTOMS_CENTERS as any).map((center: any) => {
          const isDirect = directAffected.includes(center.id);
          const isIndirect = indirectAffected.includes(center.id);
          const isAffected = isDirect || isIndirect;
          const opacity = selectedRiskPoint ? (isAffected ? 1 : 0.3) : 1;

          return (
            <Marker 
              key={center.id} 
              position={[center.lat, center.lng]}
              icon={createCustomIcon(center.category, isAffected, isDirect ? '#f43f5e' : isIndirect ? '#f59e0b' : undefined)}
              opacity={opacity}
            >
              <Popup className="custom-popup">
                <div className="p-1" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                  <div className="flex items-center gap-2 mb-2">
                    {React.createElement(CATEGORY_ICONS[center.category] || Anchor, { 
                      size: 16, 
                      color: isDirect ? '#f43f5e' : isIndirect ? '#f59e0b' : CATEGORY_COLORS[center.category] || '#64748b'
                    })}
                    <span className="text-xs font-bold uppercase tracking-wider" style={{ color: isDirect ? '#f43f5e' : isIndirect ? '#f59e0b' : CATEGORY_COLORS[center.category] || '#64748b' }}>
                      {lang === 'ar' ? center.category : center.category}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 text-sm mb-1">
                    {lang === 'ar' ? center.nameAr : center.name}
                  </h3>
                  {isAffected && (
                    <div className={`p-2 rounded border text-[10px] font-bold mb-2 ${isDirect ? 'bg-red-50 border-red-100 text-red-600' : 'bg-amber-50 border-amber-100 text-amber-600'}`}>
                      {lang === 'ar' ? 
                        (isDirect ? 'تأثير جيوسياسي مباشر نشط' : 'تأثير غير مباشر محتمل') : 
                        (isDirect ? 'Active Direct Geopolitical Impact' : 'Potential Indirect Impact')}
                    </div>
                  )}
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-2">
                    <Activity size={12} />
                    <span>{lang === 'ar' ? 'العمليات نشطة' : 'Operations Active'}</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
      
      {/* Legend */}
      <div className={`absolute bottom-4 ${lang === 'ar' ? 'right-4' : 'left-4'} z-[1000] bg-black/80 backdrop-blur-md border border-white/10 p-4 rounded-xl shadow-2xl`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <div className="flex justify-between items-center mb-3">
          <h4 className="text-sm font-bold text-white">{lang === 'ar' ? 'المراكز الجمركية' : 'Customs Centers'}</h4>
          {selectedRiskPoint && (
            <button 
              onClick={onClearSelection}
              className="flex items-center gap-1 text-[10px] text-red-400 font-bold animate-pulse hover:text-red-300 transition-colors"
            >
              <ShieldAlert size={12} /> {lang === 'ar' ? 'وضع المخاطر (إلغاء)' : 'Risk Mode (Clear)'}
            </button>
          )}
        </div>
        <div className="space-y-2">
          {[
            { id: 'Sea', label: 'Maritime', labelAr: 'البحرية', color: CATEGORY_COLORS.Sea, Icon: Anchor },
            { id: 'Air', label: 'Air Cargo', labelAr: 'الشحن الجوي', color: CATEGORY_COLORS.Air, Icon: Plane },
            { id: 'Passengers', label: 'Passenger', labelAr: 'المسافرين', color: CATEGORY_COLORS.Passengers, Icon: Briefcase },
            { id: 'Land', label: 'Land', labelAr: 'البرية', color: CATEGORY_COLORS.Land, Icon: Truck },
            { id: 'Hatta', label: 'Hatta', labelAr: 'حتا', color: CATEGORY_COLORS.Hatta, Icon: Mountain },
          ].map(cat => (
            <div key={cat.id} className="flex items-center gap-2 opacity-80 hover:opacity-100 transition-opacity">
              <div className="w-6 h-6 rounded-full flex items-center justify-center shadow-lg" style={{ backgroundColor: cat.color }}>
                <cat.Icon size={12} color="white" />
              </div>
              <span className="text-xs text-white/80">{lang === 'ar' ? cat.labelAr : cat.label}</span>
            </div>
          ))}
        </div>
        {selectedRiskPoint && (
          <div className="mt-4 pt-4 border-t border-white/10">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-ping" />
              <span className="text-[10px] text-red-400 font-bold uppercase tracking-widest">{lang === 'ar' ? 'المناطق المتأثرة' : 'Affected Areas'}</span>
            </div>
            <p className="text-[10px] text-white/60 leading-tight max-w-[180px]">
              {lang === 'ar' ? selectedRiskPoint.nameAr : selectedRiskPoint.name}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
