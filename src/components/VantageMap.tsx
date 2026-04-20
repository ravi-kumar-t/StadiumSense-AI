"use client";

import React from 'react';
import stadiumData from '../data/mockStadiumData.json';

interface VantageMapProps {
  onZoneSelect: (zoneId: string) => void;
  selectedZone: string | null;
  highlightedPath: string[];
}

export default function VantageMap({ onZoneSelect, selectedZone, highlightedPath }: VantageMapProps) {
  // Helper to determine color based on density
  const getDensityColor = (density: number) => {
    if (density >= 80) return '#ef4444'; // Red-500
    if (density >= 50) return '#eab308'; // Yellow-500
    return '#22c55e'; // Green-500
  };

  // Helper to determine if an edge is part of the highlighted path
  const isEdgeInPath = (source: string, target: string) => {
    if (!highlightedPath || highlightedPath.length < 2) return false;
    for (let i = 0; i < highlightedPath.length - 1; i++) {
      if (
        (highlightedPath[i] === source && highlightedPath[i + 1] === target) ||
        (highlightedPath[i] === target && highlightedPath[i + 1] === source)
      ) {
        return true;
      }
    }
    return false;
  };

  return (
    <div className="w-full h-[400px] glass-panel rounded-2xl flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <h3 className="absolute top-4 left-4 text-slate-300 font-semibold text-sm z-10">Live Stadium Map</h3>
      
      <svg 
        viewBox="0 0 100 100" 
        className="w-full h-full max-w-md drop-shadow-lg"
        style={{ filter: 'drop-shadow(0 0 10px rgba(0,0,0,0.5))' }}
      >
        {/* Draw Edges */}
        {stadiumData.edges.map((edge, idx) => {
          const sourceZone = stadiumData.zones.find(z => z.id === edge.source);
          const targetZone = stadiumData.zones.find(z => z.id === edge.target);
          if (!sourceZone || !targetZone) return null;

          const inPath = isEdgeInPath(edge.source, edge.target);

          return (
            <line
              key={`edge-${idx}`}
              x1={sourceZone.x}
              y1={sourceZone.y}
              x2={targetZone.x}
              y2={targetZone.y}
              stroke={inPath ? '#3b82f6' : 'rgba(255,255,255,0.1)'}
              strokeWidth={inPath ? 3 : 1}
              className={`transition-all duration-500 ${inPath ? 'animate-pulse' : ''}`}
            />
          );
        })}

        {/* Draw Nodes */}
        {stadiumData.zones.map((zone) => {
          const isSelected = selectedZone === zone.id;
          const isInPath = highlightedPath.includes(zone.id);
          const fillColor = getDensityColor(zone.density);

          return (
            <g 
              key={zone.id} 
              className="cursor-pointer transition-transform hover:scale-110"
              style={{ transformOrigin: `${zone.x}px ${zone.y}px` }}
              onClick={() => onZoneSelect(zone.id)}
            >
              <circle
                cx={zone.x}
                cy={zone.y}
                r={isSelected ? 6 : 4}
                fill={fillColor}
                stroke={isInPath ? '#3b82f6' : (isSelected ? '#fff' : 'rgba(0,0,0,0.5)')}
                strokeWidth={isInPath ? 1.5 : 1}
                className="transition-all duration-300"
              />
              <text
                x={zone.x}
                y={zone.y + (zone.y > 50 ? 8 : -6)}
                textAnchor="middle"
                fontSize="3.5"
                fill="#cbd5e1"
                className={`pointer-events-none transition-opacity duration-300 ${isSelected ? 'font-bold fill-white' : ''}`}
              >
                {zone.name}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="absolute bottom-4 right-4 flex gap-3 text-[10px] text-slate-400 glass-panel-light px-3 py-1.5 rounded-full">
        <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500"></span> Clear</div>
        <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500"></span> Moderate</div>
        <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> Congested</div>
      </div>
    </div>
  );
}
