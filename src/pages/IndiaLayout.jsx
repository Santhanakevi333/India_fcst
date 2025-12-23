import React, { useState, useEffect, useMemo } from "react";
import IndiaMapFull from "../components/IndiaMap.jsx";
import { feature } from "topojson-client";
import logo from "../assets/Leapwind.png"; 
import carbonfb from "../assets/saved_co2.png";
import StateSummaryList from "../components/StateSummaryList.jsx";
import StateBlockDetails from "../components/StateBlockDetails.jsx";

const INDIA_JSON_URL = "/india.json";

export default function IndiaLayout() {
  const [mapData, setMapData] = useState(null);
  const [activeRightState, setActiveRightState] = useState(null);
  const [rightView, setRightView] = useState("summary"); // summary | detail
  const [savedCO2, setSavedCO2] = useState("--");
  const [startDate, setStartDate] = useState("");
  const [currentDate, setCurrentDate] = useState("");

  // 1. Fetch Map Data
  useEffect(() => {
    fetch(INDIA_JSON_URL)
      .then((res) => res.json())
      .then((data) => setMapData(data))
      .catch((err) => console.error("Error loading india.json:", err));
  }, []);

  // 2. Set Dates
  useEffect(() => {
    const today = new Date();
    today.setDate(today.getDate() - 1);
    setCurrentDate(today.toLocaleDateString("en-GB").split("/").join("-"));
    setStartDate(`01-01-${today.getFullYear()}`);
  }, []);

  // 3. Fetch CO2 Stats
  useEffect(() => {
    fetch("http://172.16.7.118:8003/api/tamilnadu/wind/api.main.php")
      .then((res) => res.json())
      .then((data) => {
        if (data?.length) {
          setSavedCO2(data[0].saved_co2);
        }
      });
  }, []);

  // Common handler
  const handleStateSelect = (stateId) => {
    setActiveRightState(stateId);
    setRightView("detail");
  };

  const handleBack = () => {
    setRightView("summary");
    setActiveRightState(null);
  };

  // Pre-calculate Geometry
  const activeStateGeo = useMemo(() => {
    if (!mapData || !activeRightState) return null;
    const normalize = (str) => str.toLowerCase().replace(/[^a-z0-9]/g, "");
    const target = normalize(activeRightState);
    const districts = mapData.objects.districts.geometries.filter((d) => {
      return normalize(d.properties.st_nm) === target;
    });
    if (districts.length === 0) return null;
    return feature(mapData, {
      type: "GeometryCollection",
      geometries: districts,
    });
  }, [mapData, activeRightState]);

  // Dynamic Colors
  const dynamicStateColors = useMemo(() => {
    const defaultColor = "#1e88e5";
    const highlightColor = "#059862";
    const statesList = [
      "tamil-nadu", "kerala", "karnataka", "andhra-pradesh",
      "maharashtra", "madhya-pradesh", "gujarat", "rajasthan", "telangana"
    ];
    const colors = {};
    statesList.forEach((state) => {
      if (activeRightState === state && rightView === "detail") {
        colors[state] = highlightColor;
      } else {
        colors[state] = defaultColor;
      }
    });
    return colors;
  }, [activeRightState, rightView]);

  return (
    <div className="w-full min-h-screen bg-white flex flex-col md:h-screen md:overflow-hidden">

      {/* ================= HEADER ================= */}

      {/* Mobile Header */}
      <div className="md:hidden w-full py-2 flex justify-center items-center shadow relative z-20 bg-white">
        <img src={logo} alt="logo" className="h-14 w-auto" />
      </div>

      {/* Desktop Header */}
      <div className="hidden md:flex w-full bg-white py-1 px-4 lg:px-16 justify-between items-center shadow-md z-20 relative">

        {/* Left: Logo */}
        <div className="shrink-0">
          <img src={logo} alt="logo" className="h-10 w-auto" />
        </div>

        {/* Right: Stats Group + Menu */}
        <div className="flex items-center gap-6 lg:gap-10">

          {/* CO2 Stats Container */}
          <div className="flex rounded-md px-2 py-1 items-center gap-1">
            <img
              src={carbonfb}
              className="w-12 h-12 lg:w-14 lg:h-14"
              alt="CO2"
            />
            <div className="flex flex-col items-">
              <h2 className="text-xl font-bold text-[#2596be] uppercase ">
                Saved CO₂
              </h2>
              <p className="text-[12px] text-gray-500 font-medium">
                {startDate} to {currentDate}
              </p>
              <p className="text-xl font-extrabold text-gray-800 mt-0.5">
                {savedCO2}
              </p>
            </div>
          </div>

          {/* Menu Icon */}
          <button className="p-2 hover:bg-gray-100 rounded-full transition text-gray-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
            </svg>
          </button>

        </div>
      </div>
      {/* =========================================== */}


      {/* MAIN CONTENT */}
      <div className="
        w-full
        flex
        flex-col
        md:flex-row
        px-2
        py-1
        md:px-2
        md:py-1

        overflow-y-auto md:overflow-hidden
        h-auto md:h-[calc(100vh-140px)]
      ">

        {/* LEFT: INDIA MAP */}
        <div className="w-full md:w-[45%] flex justify-center items-center shrink-0 mb-4 relative z-0 md:mb-0">
          <div className="
            w-full
            /* UPDATED SECTION: Increased Mobile Height */
            h-[45vh]        
            min-h-[350px]
            /* End Update */
            
            sm:h-[45vh]
            md:h-[calc(100vh-160px)]
            flex
            justify-center
            items-center
          ">
            <IndiaMapFull
              stateColors={dynamicStateColors}
              onStateClick={handleStateSelect}
            />
          </div>
        </div>

        {/* RIGHT: STATE PANEL */}
        <div className="w-full md:w-1/2 flex justify-center items-center md:h-full shrink-0 relative p-2">

          {/* Summary View */}
          <div
            className={`
              relative md:absolute md:inset-0
              flex justify-center items-start
              transition-all duration-500 ease-in-out

              ${rightView === "summary"
                ? "opacity-100 translate-x-0"
                : "opacity-0 md:translate-x-10 pointer-events-none"}
            `}
          >
            <div className="w-full md:w-3/4 lg:w-2/3 xl:w-[60%] max-h-[70vh]">
              <StateSummaryList onShowState={handleStateSelect} />
            </div>
          </div>

          {/* Detail View */}
          <div
            className={`
              relative md:absolute md:inset-0
              flex justify-center items-start
              transition-all duration-500 ease-in-out

              ${rightView === "detail"
                ? "opacity-100 translate-x-0"
                : "opacity-0 md:translate-x-10 pointer-events-none"}
            `}
          >
            {activeRightState && (
              <StateBlockDetails
                stateId={activeRightState}
                onBack={handleBack}
              />
            )}
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="w-full shrink-0 relative backdrop-blur-xl bg-linear-to-r from-[#051937]/80 via-[#003d5c]/80 to-[#003b72]/80 text-white mt-auto">
        <div className="w-full bg-[#000d25]/70 text-gray-300 text-center py-2 text-xs border-t border-white/10 backdrop-blur-lg">
          © {new Date().getFullYear()} LEAP GREEN ENERGY – All Rights Reserved.
        </div>
      </div>
    </div>
  );
}