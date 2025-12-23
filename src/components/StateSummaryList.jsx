import React, { useEffect, useState } from "react";
import bannerImg from "../assets/centuryTrend.jpeg"
// 

/* ========= REAL API STATES ========= */
const API_STATES = [
  { name: "Tamil Nadu", api: "http://172.16.7.118:8003/api/tamilnadu/wind/api.tnForecast.php?type=st&slot=mins" },
  { name: "Kerala", api: "http://172.16.7.118:8003/api/kerala/wind/api.klForecast.php?type=st&slot=mins" },
  { name: "Karnataka", api: "http://172.16.7.118:8003/api/karnataka/wind/api.kaForecast.php?type=st&slot=mins" },
  { name: "Rajasthan", api: "http://172.16.7.118:8003/api/rajasthan/wind/api.rjForecast.php?type=st&slot=mins" },
];

// Dummy states
const DUMMY_STATES = [
  { name: "Andhra Pradesh", value: 154 },
  { name: "Maharashtra", value: 238 },
  { name: "Madhya Pradesh", value: 112 },
  { name: "Gujarat", value: 198 },
  { name: "Telangana", value: 141 },
];

export default function StateSummaryList({ onShowState }) {
  const [rows, setRows] = useState([]);
  const [savedCO2, setSavedCO2] = useState("--");
  const [savedH2O, setSavedH2O] = useState("--");
  const [startDate, setStartDate] = useState("");
  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    loadSummary();
  }, []);

  async function loadSummary() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = now.getMinutes();
    const blockMin = mm < 15 ? "00" : mm < 30 ? "15" : mm < 45 ? "30" : "45";
    const timeLabel = `${hh}:${blockMin}–${getNext(hh, blockMin)}`;

    const apiRows = await Promise.all(
      API_STATES.map(async (s) => {
        try {
          const res = await fetch(s.api);
          const json = await res.json();
          const arr = Object.values(json);
          const block = arr.find(b => b.time === `${hh}:${blockMin}`) || arr[0];
          return {
            name: s.name,
            time: timeLabel,
            value: block?.day1?.split(",")[1] || "--"
          };
        } catch {
          return { name: s.name, time: timeLabel, value: "--" };
        }
      })
    );

    const dummyRows = DUMMY_STATES.map(s => ({
      name: s.name,
      time: timeLabel,
      value: s.value
    }));

    setRows([...apiRows, ...dummyRows]);
  }

  function getNext(h, m) {
    let mm = Number(m) + 15;
    let hh = Number(h);
    if (mm >= 60) { mm = 0; hh = (hh + 1) % 24; }
    return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  }

  useEffect(() => {
    const today = new Date();
    today.setDate(today.getDate() - 1);
    setCurrentDate(today.toLocaleDateString("en-GB").split("/").join("-"));
    setStartDate(`01-01-${today.getFullYear()}`);
  }, []);

  useEffect(() => {
    fetch("http://172.16.7.118:8003/api/tamilnadu/wind/api.main.php")
      .then(res => res.json())
      .then(data => {
        if (data?.length) {
          setSavedCO2(data[0].saved_co2);
          setSavedH2O(data[0].saved_h2o);
        }
      });
  }, []);


  return (
    <div className="flex flex-col gap-6">


      {/* ================= BLOCK 1: TABLE CARD ================= */}

      <div className="  w-full
  max-w-xl
  bg-linear-to-br from-[#1e88e5] to-[#1e88e5]/20
  rounded-xl
  p-2
  shadow
  relative
  z-10">

        <h3 className="text-xs
  sm:text-sm
  md:text-sm
  font-semibold
  mb-1
  uppercase
  border-b
  pb-1">
          Current Block 15-min State Forecast : <span className="font-extrabold text-red-700 font-mono"> {
            (() => {
              const now = new Date();
              const hours = now.getHours();
              const minutes = now.getMinutes();
              const startMinutes = Math.floor(minutes / 15) * 15;

              const startTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, startMinutes);
              const endTime = new Date(startTime.getTime() + 15 * 60 * 1000);

              const formatTime = (date) => {
                const h = String(date.getHours()).padStart(2, '0');
                const m = String(date.getMinutes()).padStart(2, '0');
                return `${h}:${m}`;
              };

              return `${formatTime(startTime)} - ${formatTime(endTime)}`;
            })()
          } </span>
        </h3>

        <div className="rounded-xl w-[] overflow-hidden bg-white/60">
          <table className="w-full">
            <thead className="bg-white/70">
              <tr>
                <th className="p-1 text-xs text-center text-green-600">State</th>
                <th className="p-1 text-xs text-center text-green-600">Forecast</th>
                <th className="p-1 text-xs text-center text-green-600"> Prev - Future </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-t">
                  <td className="p-0.5 sm:p-1 text-xs text-center font-semibold">{r.name}</td>
                  <td className="p-0.5 sm:p-1 text-xs text-center font-semibold">
                    {r.value} MW
                  </td>
                  <td className="p-0.5 text-center font-semibold text-red-700">
                    <button onClick={() =>
                      onShowState(r.name.toLowerCase().replace(/\s+/g, "-"))
                    } className="px-2 py-0.5 text-xs rounded-lg bg-red-700 text-white">show </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/*  IMAGE SECTION  */}

      <div className="w-full flex justify-center mb-2">
        <img
          src={bannerImg}
          alt="Wind Speed Trend"
         
     className="
    w-full
    max-h-[110px]     /* MOBILE */
    sm:max-h-[140px]  /* small tablets */
    md:max-h-[180px]  /* desktop */
    object-contain
    rounded-lg
  "
        />
      </div>

    </div>
  );
}

