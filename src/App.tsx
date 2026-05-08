/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Terminal, Target, Wifi, ShieldAlert, Radio, Activity, Zap } from 'lucide-react';
import StrikeVisualizer from './components/StrikeVisualizer';
import { cn } from './lib/utils';

export default function App() {
  const [inputLat, setInputLat] = useState('40.7128');
  const [inputLng, setInputLng] = useState('-74.0060');
  const [isLaunched, setIsLaunched] = useState(false);
  const [launchPhase, setLaunchPhase] = useState<'NONE' | 'PREPARING' | 'FLIGHT'>('NONE');
  const [eta, setEta] = useState(42);
  const [launchProgress, setLaunchProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>(['[SECURE_BOOT] KERNEL LOADED', 'ACCESS GRANTED: LEVEL 4 CLEARED', 'READY FOR TARGET ASSIGNMENT']);
  const [alertLevel, setAlertLevel] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`].slice(15));
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  // Handle Preparation Progress
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (launchPhase === 'PREPARING') {
      interval = setInterval(() => {
        setLaunchProgress(prev => {
          if (prev >= 100) {
            setLaunchPhase('FLIGHT');
            setAlertLevel(0);
            addLog('MISSILES LAUNCHED AND HEADED FOR TARGET');
            return 100;
          }
          return prev + 1; // 1% per 100ms = 10s total
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [launchPhase]);

  // Handle ETA Countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (launchPhase === 'FLIGHT' && eta > 0) {
      interval = setInterval(() => {
        setEta(prev => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [launchPhase, eta]);

  const handleLaunch = () => {
    const lat = parseFloat(inputLat);
    const lng = parseFloat(inputLng);

    if (isNaN(lat) || isNaN(lng) || lat < 38.9 || lat > 41.4 || lng < -75.6 || lng > -73.8) {
      addLog('EXCEPTION: COORDINATES OUTSIDE JURISDICTION');
      setAlertLevel(1);
      setTimeout(() => setAlertLevel(0), 3000);
      return;
    }

    setIsLaunched(true);
    setLaunchPhase('PREPARING');
    setLaunchProgress(0);
    addLog('PROTOCOL AD-10 INITIALIZED...');
    addLog('SENDING NUKE AND MISSILES TO JOHN ANIKS HOUSE...');
    setTimeout(() => addLog('TRAJECTORY SYNC ESTABLISHED'), 800);
    setTimeout(() => addLog('VERIFYING AUTHORIZATION CODES...'), 1400);
    setTimeout(() => addLog('PAYLOAD ARMED'), 2000);
    setTimeout(() => addLog('DELIVERY SEQUENCE COMMENCED'), 2800);
    
    setAlertLevel(3);
  };

  const reset = () => {
    setIsLaunched(false);
    setLaunchPhase('NONE');
    setLaunchProgress(0);
    setEta(42);
    setAlertLevel(0);
    addLog('SYSTEM RE-ARMED. STANDING BY.');
  };

  return (
    <div className="relative h-screen w-screen bg-[#00080f] text-[#a0aec0] flex flex-col overflow-hidden border-4 border-[#1a202c] crt-effect">
      <div className="scanline" />
      
      {/* Official Header */}
      <header className="h-14 border-b border-[#2d3748] bg-[#0a1118] flex items-center justify-between px-8 flex-shrink-0 z-10 shadow-lg">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-[8px] tracking-[0.4em] text-[#4a5568] font-bold uppercase">U.S. Strategic Command</span>
            <div className="flex items-center gap-3">
              <h1 className="text-sm font-bold tracking-widest text-[#cbd5e0] uppercase border-l-2 border-[#3182ce] pl-3">Sector Control // NJ-CMD-ALPHA</h1>
              <div className="px-2 py-0.5 bg-[#2d3748] text-[7px] text-[#cbd5e0] font-bold rounded-sm border border-[#4a5568]">SECURE_TERMINAL</div>
            </div>
          </div>
        </div>
        <div className="flex gap-12 text-[9px] text-[#4a5568] uppercase tracking-tighter font-bold">
          <span className="flex items-center gap-2">
            <div className={cn("w-1.5 h-1.5 rounded-full", isLaunched ? "bg-red-500 animate-pulse" : "bg-blue-500")} />
            System: {isLaunched ? "CRITICAL" : "OPERATIONAL"}
          </span>
          <span className="flex items-center gap-2">
            <Wifi size={10} />
            Uplink: ENCRYPTED
          </span>
          <span>AuthID: {isLaunched ? "OMEGA-7" : "GARDEN_STATE"}</span>
        </div>
      </header>

      {/* Critical Alert Overlay */}
      <AnimatePresence>
        {alertLevel === 3 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 pointer-events-none flex items-center justify-center bg-red-950/20 backdrop-blur-[1px]"
          >
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className="bg-[#050505] p-10 border-2 border-red-800 flex flex-col items-center gap-6 text-center pointer-events-auto shadow-[0_0_100px_rgba(155,0,0,0.4)]"
             >
                <div className="relative">
                  <ShieldAlert size={80} className="text-red-700 animate-pulse" />
                  <div className="absolute inset-0 bg-red-600 blur-2xl opacity-20" />
                </div>
                <div>
                  <h2 className="text-5xl font-black text-red-700 uppercase tracking-tighter mb-2">Active Launch</h2>
                  <p className="text-red-600 tracking-[0.4em] text-[10px] font-bold uppercase">Strike Sequence In Progress</p>
                </div>
                <div className="w-full h-1 bg-red-900 overflow-hidden mt-4">
                   <div 
                     className="h-full bg-red-500 shadow-[0_0_10px_rgba(255,0,0,0.8)] transition-all duration-100 ease-linear"
                     style={{ width: `${launchProgress}%` }}
                   />
                </div>
                <div className="flex justify-between w-full text-[8px] text-red-900 font-bold mt-1">
                  <span>AUTH_SEQ: {launchProgress}%</span>
                  <span>TIME_REM: {Math.ceil((100 - launchProgress) / 10)}s</span>
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar Container */}
        <aside className="w-80 bg-[#000a14] border-r border-[#1a202c] p-6 flex flex-col gap-6 flex-shrink-0 z-10">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#2d3748] pb-1">
              <label className="text-[9px] text-[#4a5568] uppercase tracking-[0.2em] font-black">Target Parameters</label>
              <Target size={12} className="text-[#2d3748]" />
            </div>
            <div className="grid grid-cols-1 gap-3">
              <div className="space-y-1">
                <span className="text-[8px] text-[#4a5568] uppercase">Coordinate Latitude</span>
                <input 
                  type="text" 
                  value={inputLat} 
                  onChange={e => setInputLat(e.target.value)}
                  disabled={isLaunched}
                  className="w-full bg-[#050a0f] border border-[#2d3748] px-3 py-2.5 text-[#63b3ed] outline-none focus:border-[#4299e1] transition-colors text-xs font-bold tracking-widest disabled:opacity-30"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[8px] text-[#4a5568] uppercase">Coordinate Longitude</span>
                <input 
                  type="text" 
                  value={inputLng} 
                  onChange={e => setInputLng(e.target.value)}
                  disabled={isLaunched}
                  className="w-full bg-[#050a0f] border border-[#2d3748] px-3 py-2.5 text-[#63b3ed] outline-none focus:border-[#4299e1] transition-colors text-xs font-bold tracking-widest disabled:opacity-30"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-1 h-3 bg-[#4a5568]" />
              <label className="text-[9px] text-[#4a5568] uppercase tracking-widest font-black">Target Profile</label>
            </div>
            <div className="p-4 bg-[#050a0f] border border-[#1a202c] text-[10px] leading-relaxed text-[#718096] uppercase tracking-tighter">
              <div className="flex justify-between mb-1">
                <span>Identity:</span>
                <span className="text-[#cbd5e0] font-bold">John Anik's House</span>
              </div>
              <div className="flex justify-between mb-1">
                <span>Sector:</span>
                <span className="text-[#cbd5e0]">NJ-ALPHA-9</span>
              </div>
              <div className="flex justify-between">
                <span>Class:</span>
                <span className="text-[#cbd5e0]">Residential B-12</span>
              </div>
            </div>
          </div>

          <div className="flex-1 flex flex-col gap-2 overflow-hidden bg-[#050a0f] border border-[#1a202c] p-1">
             <div className="bg-[#0a1118] p-2 flex items-center justify-between">
                <span className="text-[8px] text-[#4a5568] font-bold uppercase tracking-widest">Protocol Stream</span>
                <Terminal size={10} className="opacity-30" />
             </div>
             <div className="flex-1 p-3 text-[9px] font-mono overflow-y-auto space-y-1.5 scrollbar-hide" ref={scrollRef}>
                {logs.map((log, i) => (
                  <div key={i} className="flex gap-2 border-l border-[#2d3748] pl-2">
                    <span className={cn(log.includes('EXCEPTION') ? "text-red-500" : log.includes('NUKE') ? "text-[#ebf8ff] font-bold" : "text-[#4a5568]")}>{log}</span>
                  </div>
                ))}
                {isLaunched && (
                  <div className="text-red-800 animate-pulse font-bold mt-2">&gt; TRACKING PAYLOAD...</div>
                )}
             </div>
          </div>

          <div className="mt-auto pt-4">
            {!isLaunched ? (
              <button 
                onClick={handleLaunch}
                className="w-full py-4 bg-[#3182ce]/5 border border-[#3182ce] text-[#63b3ed] hover:bg-[#3182ce] hover:text-white font-black transition-all uppercase tracking-[0.3em] text-xs"
              >
                Launch
              </button>
            ) : (
              <button 
                onClick={reset}
                className="w-full py-4 bg-[#2d3748] border border-[#4a5568] text-[#a0aec0] hover:bg-red-900 hover:border-red-600 hover:text-white font-bold transition-all uppercase tracking-[0.2em] text-xs"
              >
                Reset Silo
              </button>
            )}
          </div>
        </aside>

        {/* Visualizer Display */}
        <section className="flex-1 relative bg-black flex flex-col overflow-hidden">
          <div className="absolute inset-0 dot-grid opacity-30 pointer-events-none" />
          
          <div className="absolute top-6 left-6 z-20 flex flex-col gap-1 border-l-2 border-[#3182ce] pl-4 pointer-events-none">
             <span className="text-[8px] text-[#4a5568] font-bold uppercase">Satellite Feed</span>
             <span className="text-[10px] text-[#cbd5e0] font-bold tracking-[0.2em] uppercase">Sector NJ-A / Live Relay</span>
          </div>

          <div className="absolute top-6 right-6 z-20 p-5 flex flex-col gap-1 items-end opacity-80 text-[#4a5568] pointer-events-none bg-[#00080f]/80 backdrop-blur-sm border border-[#1a202c]">
            <div className="w-24 h-[1px] bg-[#3182ce] mb-2"></div>
            <span className="text-[9px] tabular-nums tracking-widest font-bold">ALTITUDE: {isLaunched ? (launchPhase === 'FLIGHT' ? "45,000 M" : "0 M") : "---- M"}</span>
            <span className="text-[9px] tabular-nums tracking-widest font-bold">VELOCITY: {isLaunched ? (launchPhase === 'FLIGHT' ? "MACH 8.4" : "MACH 0.0") : "0.0"}</span>
            <span className="text-[9px] tabular-nums tracking-widest font-bold text-red-500">EST_TIME: {isLaunched ? `00:00:${eta.toString().padStart(2, '0')}` : "--:--:--"}</span>
          </div>

          {launchPhase === 'FLIGHT' && (
            <div className="absolute bottom-6 left-6 z-20 bg-black/80 border-2 border-red-900 p-4 shadow-[0_0_30px_rgba(255,0,0,0.2)]">
               <div className="flex items-center gap-3">
                  <motion.div 
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="w-3 h-3 bg-red-600 rounded-full"
                  />
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-red-500 uppercase tracking-widest">Missiles launched and headed for target</span>
                    <span className="text-[9px] text-[#4a5568] uppercase">Impact in {eta} seconds</span>
                  </div>
               </div>
            </div>
          )}

          <div className="flex-1 p-1">
             <div className="w-full h-full border border-[#1a202c] relative">
                <StrikeVisualizer 
                  active={launchPhase === 'FLIGHT'} 
                  targetCoords={{ lat: parseFloat(inputLat), lng: parseFloat(inputLng) }} 
                />
             </div>
          </div>
        </section>
      </main>

      {/* Footer Status Bar */}
      <footer className="h-14 bg-[#0a1118] border-t border-[#2d3748] flex items-center px-8 justify-between flex-shrink-0 z-10">
        <div className="flex gap-6 items-center">
          <div className="flex flex-col">
            <span className="text-[7px] text-[#4a5568] uppercase font-bold">System Load</span>
            <div className="w-32 h-1 bg-[#1a202c] mt-1 relative">
               <div className="absolute inset-0 bg-[#3182ce] w-[12%]" />
            </div>
          </div>
          <div className="h-6 w-[1px] bg-[#1a202c]"></div>
          <div className="flex gap-3">
             <div className="px-2 py-0.5 border border-[#1a202c] text-[8px] text-[#4a5568] uppercase font-bold tracking-widest">
               Enc-D
             </div>
             <div className={cn("px-2 py-0.5 border border-red-900/40 text-[8px] uppercase font-bold tracking-widest", isLaunched ? "text-red-500 bg-red-900/10" : "text-[#4a5568]")}>
               Alert Status: {isLaunched ? "Alpha" : "Normal"}
             </div>
          </div>
        </div>
        <div className="flex items-center gap-4 font-mono text-[10px] text-[#4a5568] uppercase">
          <span className="tracking-[0.2em]">New Jersey Sector 7 // Strategic Assets Restricted</span>
        </div>
      </footer>
    </div>
  );
}
