import React, { useEffect, useRef, useState } from 'react';
import Globe from 'react-globe.gl';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, ShieldAlert, CloudRain, Zap, MapPin } from 'lucide-react';

import { RiskPoint, ReadinessLevel, TradeRoute, CustomsCenter } from '../types';
import { RISK_POINTS, TRADE_ROUTES, CUSTOMS_CENTERS } from '../constants';

// Internal routes for indirect impact calculation
const INTERNAL_ROUTES = [
  { from: 'jebel_ali', to: 'ducamz' },
  { from: 'jebel_ali', to: 'dry_port' },
  { from: 'jebel_ali', to: 'logistics_city' },
  { from: 'cargo_village', to: 'dry_port' },
  { from: 'al_maktoum_air', to: 'logistics_city' },
  { from: 'hatta', to: 'dry_port' },
];

interface RiskGlobeProps {
  lang: 'en' | 'ar';
  onPointClick?: (point: RiskPoint) => void;
  selectedRiskPoint?: RiskPoint | null;
}

export default function RiskGlobe({ lang, onPointClick, selectedRiskPoint }: RiskGlobeProps) {
  const globeRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [hoveredPoint, setHoveredPoint] = useState<RiskPoint | null>(null);

  const [points, setPoints] = useState<RiskPoint[]>(RISK_POINTS);

  // Calculate indirectly affected centers
  const getIndirectlyAffected = (directIds: string[] = []) => {
    const indirect = new Set<string>();
    directIds.forEach(id => {
      INTERNAL_ROUTES.forEach(route => {
        if (route.from === id) indirect.add(route.to);
      });
    });
    return Array.from(indirect).filter(id => !directIds.includes(id));
  };

  const activePoint = hoveredPoint || selectedRiskPoint;
  const directAffected = activePoint?.affectedCenters || [];
  const indirectAffected = getIndirectlyAffected(directAffected);

  useEffect(() => {
    // Simulate dynamic data updates
    const interval = setInterval(() => {
      setPoints(currentPoints => {
        const newPoints = [...currentPoints];
        const randomIndex = Math.floor(Math.random() * newPoints.length);
        const severities: ('low' | 'medium' | 'high')[] = ['low', 'medium', 'high'];
        const randomSeverity = severities[Math.floor(Math.random() * severities.length)];
        
        newPoints[randomIndex] = {
          ...newPoints[randomIndex],
          severity: randomSeverity
        };
        return newPoints;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setDimensions({ width, height });
      }
    };

    updateDimensions();
    const observer = new ResizeObserver(updateDimensions);
    if (containerRef.current) observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Auto-rotate the globe
    if (globeRef.current) {
      globeRef.current.controls().autoRotate = true;
      globeRef.current.controls().autoRotateSpeed = 0.5;
      globeRef.current.pointOfView({ lat: 25.2, lng: 55.3, altitude: 2 });
    }
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return '#f43f5e';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#3b82f6';
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'weather': return <CloudRain size={16} />;
      case 'cyber': return <Zap size={16} />;
      case 'geopolitical': return <ShieldAlert size={16} />;
      default: return <MapPin size={16} />;
    }
  };

  return (
    <div ref={containerRef} className="relative w-full h-full bg-[#050505] rounded-xl overflow-hidden border border-white/10">
      <Globe
        ref={globeRef}
        width={dimensions.width}
        height={dimensions.height}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-dark.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
        
        // Trade Routes
        arcsData={TRADE_ROUTES}
        arcStartLat={(d: any) => d.startLat}
        arcStartLng={(d: any) => d.startLng}
        arcEndLat={(d: any) => d.endLat}
        arcEndLng={(d: any) => d.endLng}
        arcColor={(d: any) => {
          const isAffected = (hoveredPoint?.affectedRoutes?.includes(d.id)) || 
                            (selectedRiskPoint?.affectedRoutes?.includes(d.id));
          return isAffected ? ['#f43f5e', '#f43f5e'] : d.color;
        }}
        arcDashLength={0.4}
        arcDashGap={0.2}
        arcDashAnimateTime={(d: any) => {
          const isAffected = (hoveredPoint?.affectedRoutes?.includes(d.id)) || 
                            (selectedRiskPoint?.affectedRoutes?.includes(d.id));
          return isAffected ? 1000 : 2000;
        }}
        arcStroke={(d: any) => {
          const isAffected = (hoveredPoint?.affectedRoutes?.includes(d.id)) || 
                            (selectedRiskPoint?.affectedRoutes?.includes(d.id));
          return isAffected ? 1.5 : 0.5;
        }}

        // Risk Zones & Customs Centers (Points)
        pointsData={[
          ...points.map(p => ({ ...p, pointType: 'risk' })),
          ...CUSTOMS_CENTERS.map(c => ({ ...c, pointType: 'center' }))
        ]}
        pointLat={(d: any) => d.lat}
        pointLng={(d: any) => d.lng}
        pointColor={(d: any) => {
          if (d.pointType === 'risk') return getSeverityColor(d.severity);
          const isDirect = directAffected.includes(d.id);
          const isIndirect = indirectAffected.includes(d.id);
          if (isDirect) return '#f43f5e'; // Red for direct
          if (isIndirect) return '#f59e0b'; // Amber for indirect
          return '#3b82f6'; // Blue for normal
        }}
        pointAltitude={(d: any) => d.pointType === 'risk' ? 0.05 : 0.02}
        pointRadius={(d: any) => {
          if (d.pointType === 'risk') {
            return d.severity === 'high' ? 1.2 : d.severity === 'medium' ? 0.8 : 0.4;
          }
          const isAffected = directAffected.includes(d.id) || indirectAffected.includes(d.id);
          return isAffected ? 0.6 : 0.3;
        }}
        pointsMerge={false}
        
        // Rings for all severities & affected centers
        ringsData={[
          ...points,
          ...CUSTOMS_CENTERS.filter(c => directAffected.includes(c.id) || indirectAffected.includes(c.id))
        ]}
        ringLat={(d: any) => d.lat}
        ringLng={(d: any) => d.lng}
        ringColor={(d: any) => {
          if ('severity' in d) return getSeverityColor(d.severity);
          return directAffected.includes(d.id) ? '#f43f5e' : '#f59e0b';
        }}
        ringMaxRadius={(d: any) => {
          if ('severity' in d) return d.severity === 'high' ? 12 : d.severity === 'medium' ? 7 : 3;
          return directAffected.includes(d.id) ? 8 : 5;
        }}
        ringPropagationSpeed={(d: any) => {
          if ('severity' in d) return d.severity === 'high' ? 5 : d.severity === 'medium' ? 2 : 1;
          return 3;
        }}
        ringRepeatPeriod={(d: any) => {
          if ('severity' in d) return d.severity === 'high' ? 500 : d.severity === 'medium' ? 1200 : 2500;
          return 1000;
        }}

        // Labels using HTML elements for CSS animations
        htmlElementsData={[
          ...points.map(p => ({ ...p, pointType: 'risk' })),
          ...CUSTOMS_CENTERS.filter(c => directAffected.includes(c.id) || indirectAffected.includes(c.id)).map(c => ({ ...c, pointType: 'center' }))
        ]}
        htmlElement={(d: any) => {
          const el = document.createElement('div');
          el.innerText = lang === 'ar' ? d.nameAr : d.name;
          const baseClasses = "px-2 py-1 rounded-md text-[10px] font-bold whitespace-nowrap backdrop-blur-md border pointer-events-auto cursor-pointer transition-all duration-500 shadow-lg";
          
          if (d.pointType === 'risk') {
            const color = getSeverityColor(d.severity);
            if (d.severity === 'high') {
              el.className = `${baseClasses} animate-pulse bg-rose-500/30 text-rose-400 border-rose-500/60 scale-110`;
              el.style.boxShadow = `0 0 15px ${color}44`;
            } else if (d.severity === 'medium') {
              el.className = `${baseClasses} bg-amber-500/20 text-amber-400 border-amber-500/40 animate-[pulse_3s_ease-in-out_infinite]`;
              el.style.boxShadow = `0 0 10px ${color}33`;
            } else {
              el.className = `${baseClasses} bg-emerald-500/10 text-emerald-400 border-emerald-500/30`;
            }
            el.onclick = () => onPointClick?.(d);
            el.onmouseenter = () => setHoveredPoint(d);
            el.onmouseleave = () => setHoveredPoint(null);
          } else {
            const isDirect = directAffected.includes(d.id);
            el.className = `${baseClasses} ${isDirect ? 'bg-rose-500/40 text-rose-100 border-rose-500 animate-bounce' : 'bg-amber-500/30 text-amber-100 border-amber-500'}`;
            el.style.fontSize = '9px';
          }
          
          return el;
        }}
        htmlAltitude={0.06}

        // Interactions
        onPointHover={(point: any) => point?.pointType === 'risk' && setHoveredPoint(point)}
        onPointClick={(point: any) => point?.pointType === 'risk' && onPointClick?.(point)}
      />

      <AnimatePresence>
        {(hoveredPoint || selectedRiskPoint) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-6 left-6 right-6 md:left-auto md:right-6 md:w-96 bg-[#0a0a0a]/95 backdrop-blur-xl border border-white/10 rounded-xl p-5 shadow-2xl pointer-events-auto z-50"
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
          >
            {(() => {
              const point = hoveredPoint || selectedRiskPoint;
              if (!point) return null;
              return (
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-xl ${
                      point.severity === 'high' ? 'bg-rose-500/20 text-rose-400 animate-pulse' :
                      point.severity === 'medium' ? 'bg-amber-500/20 text-amber-400' :
                      'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {getIcon(point.type || '')}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-bold text-base">
                          {lang === 'ar' ? point.nameAr : point.name}
                        </h3>
                        <span className={`text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full font-bold ${
                          point.severity === 'high' ? 'bg-rose-500 text-white' :
                          point.severity === 'medium' ? 'bg-amber-500 text-black' :
                          'bg-emerald-500 text-white'
                        }`}>
                          {lang === 'ar' ? 
                            (point.severity === 'high' ? 'عالي' : point.severity === 'medium' ? 'متوسط' : 'منخفض') : 
                            point.severity}
                        </span>
                      </div>
                      <p className="text-xs text-white/60 leading-relaxed">
                        {lang === 'ar' ? point.descriptionAr : point.description}
                      </p>
                    </div>
                  </div>

                  {/* Affected Centers Summary */}
                  {(directAffected.length > 0 || indirectAffected.length > 0) && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-rose-500/10 rounded-lg border border-rose-500/20">
                        <p className="text-[10px] font-bold text-rose-400 uppercase mb-2 flex items-center gap-1">
                          <AlertTriangle size={10} />
                          {lang === 'ar' ? 'تأثير مباشر' : 'Direct Impact'}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {directAffected.map(id => {
                            const center = CUSTOMS_CENTERS.find(c => c.id === id);
                            return (
                              <span key={id} className="text-[9px] bg-rose-500/20 text-rose-200 px-1.5 py-0.5 rounded border border-rose-500/30">
                                {lang === 'ar' ? center?.nameAr : center?.name}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      <div className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/20">
                        <p className="text-[10px] font-bold text-amber-400 uppercase mb-2 flex items-center gap-1">
                          <ShieldAlert size={10} />
                          {lang === 'ar' ? 'تأثير غير مباشر' : 'Indirect Impact'}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {indirectAffected.map(id => {
                            const center = CUSTOMS_CENTERS.find(c => c.id === id);
                            return (
                              <span key={id} className="text-[9px] bg-amber-500/20 text-amber-200 px-1.5 py-0.5 rounded border border-amber-500/30">
                                {lang === 'ar' ? center?.nameAr : center?.name}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Detailed Impact & Mitigation */}
                  <div className="space-y-3">
                    {point.impact && (
                      <div className="p-3 bg-white/5 rounded-lg border border-white/10">
                        <p className="text-[10px] font-bold text-white/40 uppercase mb-1">
                          {lang === 'ar' ? 'تحليل الأثر' : 'Impact Analysis'}
                        </p>
                        <p className="text-xs text-white/80 italic leading-relaxed">
                          {lang === 'ar' ? point.impactAr : point.impact}
                        </p>
                      </div>
                    )}

                    {point.mitigation && (
                      <div className="p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                        <p className="text-[10px] font-bold text-emerald-400 uppercase mb-1">
                          {lang === 'ar' ? 'استراتيجية التخفيف' : 'Mitigation Strategy'}
                        </p>
                        <ul className="list-disc list-inside space-y-1">
                          {(lang === 'ar' ? point.mitigationAr : point.mitigation)?.map((m, i) => (
                            <li key={i} className="text-xs text-emerald-100/90 leading-relaxed">
                              {m}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Legend */}
      <div className="absolute top-6 left-6 bg-[#0a0a0a]/80 backdrop-blur-md border border-white/10 rounded-xl p-4 pointer-events-none">
        <h4 className="text-xs font-bold uppercase tracking-wider text-white/50 mb-3">
          {lang === 'ar' ? 'مفتاح الخريطة' : 'Map Legend'}
        </h4>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-rose-500"></div>
            <span className="text-xs text-white/80">{lang === 'ar' ? 'خطر عالي' : 'High Risk'}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
            <span className="text-xs text-white/80">{lang === 'ar' ? 'خطر متوسط' : 'Medium Risk'}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            <span className="text-xs text-white/80">{lang === 'ar' ? 'خطر منخفض' : 'Low Risk'}</span>
          </div>
          <div className="flex items-center gap-2 mt-4 pt-2 border-t border-white/10">
            <div className="w-3 h-[2px] bg-gradient-to-r from-emerald-500 to-blue-500"></div>
            <span className="text-xs text-white/80">{lang === 'ar' ? 'طرق التجارة' : 'Trade Routes'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
