import React, { useEffect, useState } from "react";

// Reuse your API mapping
const API_STATES = [
  { id: "tamil-nadu", name: "Tamil Nadu", api: "http://172.16.7.118:8003/api/tamilnadu/wind/api.tnForecast.php?type=st&slot=mins" },
  { id: "kerala", name: "Kerala", api: "http://172.16.7.118:8003/api/kerala/wind/api.klForecast.php?type=st&slot=mins" },
  { id: "karnataka", name: "Karnataka", api: "http://172.16.7.118:8003/api/karnataka/wind/api.kaForecast.php?type=st&slot=mins" },
  { id: "rajasthan", name: "Rajasthan", api: "http://172.16.7.118:8003/api/rajasthan/wind/api.rjForecast.php?type=st&slot=mins" },
  // Add dummies if needed or handle graceful failures
];

export default function StateBlockDetails({ stateId, onBack }) {
  const [blocks, setBlocks] = useState([]);
  const [stateName, setStateName] = useState("");

  useEffect(() => {
    // 1. Find State Info
    const normalize = (str) => str?.toLowerCase().replace(/[^a-z0-9]/g, "");
    const target = normalize(stateId);
    
    // Find matching state from API list or default to formatted ID
    const foundState = API_STATES.find(s => normalize(s.name) === target);
    const displayName = foundState ? foundState.name : stateId.replace(/-/g, " ").toUpperCase();
    const apiUrl = foundState ? foundState.api : null;

    setStateName(displayName);

    // 2. Generate Time Slots & Fetch Data
    loadBlockData(apiUrl);

    // Optional: Refresh every minute to keep time slots accurate
    const timer = setInterval(() => loadBlockData(apiUrl), 60000);
    return () => clearInterval(timer);
  }, [stateId]);

  async function loadBlockData(apiUrl) {
    // A. Generate the 5 time slots (2 prev, 1 current, 2 future)
    const slots = generateTimeSlots(); // returns array of { start, end, type }

    // B. Fetch API Data
    let apiData = [];
    if (apiUrl) {
      try {
        const res = await fetch(apiUrl);
        const json = await res.json();
        apiData = Object.values(json); // Convert object to array if needed
      } catch (err) {
        console.error("Error fetching state detail:", err);
      }
    }

    // C. Map Slots to Data
    const mappedBlocks = slots.map((slot) => {
      // Logic to find matching time in API response
      // Your API likely uses "HH:MM" format for the 'time' key
      const match = apiData.find(d => d.time === slot.start);
      
      // Parse value (based on your existing logic: "DAY1,VALUE")
      let val = "--";
      if (match && match.day1) {
        const parts = match.day1.split(",");
        if (parts.length > 1) val = parts[1];
      } else if (!apiUrl) {
         // Random Dummy Value for non-API states
         val = Math.floor(Math.random() * 200 + 100); 
      }

      return { ...slot, value: val };
    });

    setBlocks(mappedBlocks);
  }

  // Helper: Generate 5 distinct 15-min slots centered on current time
  function generateTimeSlots() {
    const now = new Date();
    const currentMinutes = now.getMinutes();
    const currentBlockStart = Math.floor(currentMinutes / 15) * 15;
    
    // Create a "base" date object snapped to the current 15-min block
    const baseTime = new Date(now);
    baseTime.setMinutes(currentBlockStart);
    baseTime.setSeconds(0);
    baseTime.setMilliseconds(0);

    // We want offsets: -2, -1, 0, +1, +2
    const offsets = [-2, -1, 0, 1, 2];
    
    return offsets.map(offset => {
      const t = new Date(baseTime.getTime() + offset * 15 * 60000);
      const startStr = formatHM(t);
      const endT = new Date(t.getTime() + 15 * 60000);
      const endStr = formatHM(endT);

      // Determine type
      let type = "future";
      if (offset === 0) type = "current";
      if (offset < 0) type = "past";

      return { start: startStr, end: endStr, type };
    });
  }

  function formatHM(date) {
    const h = String(date.getHours()).padStart(2, "0");
    const m = String(date.getMinutes()).padStart(2, "0");
    return `${h}:${m}`;
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-start pt-10 px-4">
      
      {/* HEADER: Back Button & State Title */}
      <div className="w-full max-w-md flex justify-between items-center mb-8 relative">
        <button 
          onClick={onBack}
          className="bg-black text-white px-4 py-1.5 rounded-md text-sm font-medium hover:bg-gray-800 transition flex items-center gap-2"
        >
          ← Back
        </button>

        <div className="bg-[#2d9cdb] text-white px-6 py-2 rounded-full font-bold text-lg shadow-md uppercase tracking-wide">
          {stateName}
        </div>
        
        {/* Spacer to balance the flex layout */}
        <div className="w-16"></div> 
      </div>

      {/* BLOCKS LIST */}
      <div className="w-full max-w-md flex flex-col gap-3">
        {blocks.map((block, index) => (
          <div
            key={index}
            className={`
              relative w-full py-2 px-4 rounded-xl shadow-sm flex justify-between items-center
              transform transition-all duration-300 hover:scale-100
              ${
                block.type === "current"
                  ? "bg-[#0a75b3] text-white scale-120 border-2 border-blue-600 shadow-lg z-10" // Blue for Current
                  : "bg-[#7ac0e9] text-gray-900" // Pink for Past/Future
              }
            `}
          >
            {/* Time Label */}
            <span className={`font-semibold text-lg ${block.type === 'current' ? 'text-white' : 'text-gray-800'}`}>
              {block.start} – {block.end}
            </span>

            {/* Value */}
            <div className="flex items-center gap-1">
              <span className={`font-bold text-xl ${block.type === 'current' ? 'text-white' : 'text-gray-900'}`}>
                {block.value}
              </span>
              <span className={`text-sm ${block.type === 'current' ? 'text-blue-100' : 'text-gray-700'}`}>MW</span>
              
              {/* Little triangle icon for current/detail */}
              {block.type === "current" && (
                <span className="ml-2 text-xs">▼</span>
              )}
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}