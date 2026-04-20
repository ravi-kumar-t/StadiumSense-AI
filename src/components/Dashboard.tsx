"use client";

import { useState } from 'react';
import { Activity, Map as MapIcon, Navigation2, Clock } from 'lucide-react';
import VantageMap from './VantageMap';
import AIConcierge from './AIConcierge';
import { calculateFastestExit, RouteResult, ZoneId } from '../lib/routingLogic';
import stadiumData from '../data/mockStadiumData.json';

export default function Dashboard() {
  const [selectedZone, setSelectedZone] = useState<ZoneId | null>(null);
  const [routeResult, setRouteResult] = useState<RouteResult | null>(null);

  const handleCalculateRoute = () => {
    if (!selectedZone) return;
    const result = calculateFastestExit(selectedZone);
    setRouteResult(result);
  };

  const resetRoute = () => {
    setRouteResult(null);
    setSelectedZone(null);
  };

  const getDensityColorClass = (density: number) => {
    if (density >= 80) return 'text-red-400 bg-red-400/10 border-red-400/20';
    if (density >= 50) return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
    return 'text-green-400 bg-green-400/10 border-green-400/20';
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6 md:p-12 font-sans selection:bg-blue-500/30">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent tracking-tight">
            StadiumSense
          </h1>
          <p className="text-slate-400 mt-1 text-sm md:text-base">Physical Event Orchestrator</p>
        </div>
        <div className="hidden md:flex items-center gap-2 glass-panel px-4 py-2 rounded-full text-sm font-medium text-slate-300">
          <Activity className="w-4 h-4 text-green-400 animate-pulse" />
          Live Tracking Active
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
        {/* Left Column: Map and Controls */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-1000"></div>
            <VantageMap 
              onZoneSelect={(id) => { setSelectedZone(id); setRouteResult(null); }} 
              selectedZone={selectedZone}
              highlightedPath={routeResult?.path || []}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Routing Card */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2 mb-4">
                  <Navigation2 className="w-5 h-5 text-blue-400" />
                  Fastest Exit Routing
                </h2>
                <p className="text-sm text-slate-400 mb-4">
                  Select your current location on the map to find the fastest way out, actively avoiding congestion.
                </p>
                {selectedZone ? (
                  <div className="mb-4 text-sm">
                    Selected: <span className="text-blue-300 font-medium">{stadiumData.zones.find(z => z.id === selectedZone)?.name}</span>
                  </div>
                ) : (
                  <div className="mb-4 text-sm text-slate-500 italic">No zone selected</div>
                )}
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={handleCalculateRoute}
                  disabled={!selectedZone}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 px-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(37,99,235,0.3)]"
                >
                  Find Exit
                </button>
                {routeResult && (
                  <button 
                    onClick={resetRoute}
                    className="glass-panel-light hover:bg-slate-700 text-slate-300 font-medium py-2 px-4 rounded-xl transition-all"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Route Results Card */}
            <div className="glass-panel p-6 rounded-2xl">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2 mb-4">
                <MapIcon className="w-5 h-5 text-indigo-400" />
                Route Details
              </h2>
              {routeResult ? (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                  <div className="flex items-center justify-between p-3 glass-panel-light rounded-xl">
                    <span className="text-sm text-slate-400 flex items-center gap-2"><Clock className="w-4 h-4"/> Estimated Wait</span>
                    <span className="text-lg font-semibold text-slate-200">{routeResult.totalWaitTime} min</span>
                  </div>
                  <div className="text-sm text-slate-300">
                    <span className="text-slate-500 block mb-2">Path:</span>
                    <div className="flex flex-wrap gap-2">
                      {routeResult.path.map((id, idx) => (
                        <span key={idx} className="flex items-center gap-2">
                          <span className="bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded-md text-xs">
                            {stadiumData.zones.find(z => z.id === id)?.name}
                          </span>
                          {idx < routeResult.path.length - 1 && <span className="text-slate-600">→</span>}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-slate-500 italic pb-8">
                  Calculate a route to see details
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: AI Concierge and Zone Stats */}
        <div className="flex flex-col gap-6">
          <AIConcierge />
          
          {/* Quick Stats list */}
          <div className="glass-panel rounded-2xl p-6 flex-1 overflow-y-auto max-h-[400px]">
             <h2 className="text-lg font-semibold text-slate-200 mb-4 sticky top-0 bg-slate-900/80 backdrop-blur pb-2 z-10">Live Zone Status</h2>
             <div className="space-y-3">
                {stadiumData.zones.map(zone => (
                  <div key={zone.id} className={`p-3 rounded-xl border flex items-center justify-between transition-colors ${getDensityColorClass(zone.density)}`}>
                    <div>
                      <div className="font-medium text-sm">{zone.name}</div>
                      <div className="text-xs opacity-80 mt-1">{zone.type}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">{zone.density}% full</div>
                      <div className="text-xs opacity-80 mt-1">{zone.waitTimeMinutes}m wait</div>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
