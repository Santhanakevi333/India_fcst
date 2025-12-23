import React, { useEffect, useMemo } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker
} from "@vnedyalk0v/react19-simple-maps";
import { merge } from "topojson-client";


// TopoJSON
const INDIA_DISTRICTS_JSON = "/india.json";

// Map projection
const PROJECTION_CONFIG = {
  scale: 1100,
  center: [82, 23],
};

const CLICKABLE_STATES = new Set([
  "tamil-nadu",
  "kerala",
  "karnataka",
  "andhra-pradesh",
  "maharashtra",
  "madhya-pradesh",
  "gujarat",
  "rajasthan",
  "telangana",
]);

// state names
const STATE_LABELS = {
  "tamil-nadu": { name: "Tamil Nadu", coords: [78.6, 10.9] },
  "kerala": { name: "Kerala", coords: [76.5, 10.4] },
  "karnataka": { name: "Karnataka", coords: [76.3, 14.8] },
  "andhra-pradesh": { name: "Andhra Pradesh", coords: [80.5, 15.6] },
  "telangana": { name: "Telangana", coords: [79.2, 18.1] },
  "maharashtra": { name: "Maharashtra", coords: [75.5, 19.3] },
  "madhya-pradesh": { name: "Madhya Pradesh", coords: [78.5, 23.4] },
  "gujarat": { name: "Gujarat", coords: [71.8, 22.7] },
  "rajasthan": { name: "Rajasthan", coords: [73.9, 26.8] },
};

export default function IndiaMap({ stateColors = {}, onStateClick }) {
  const [topoData, setTopoData] = React.useState(null);

  // Load topojson
  useEffect(() => {
    fetch(INDIA_DISTRICTS_JSON)
      .then((res) => res.json())
      .then(setTopoData)
      .catch((err) => console.error("India map load error:", err));
  }, []);

  // Merge districts → states
  const mergedStates = useMemo(() => {
    if (!topoData) return null;

    const districts = topoData.objects.districts.geometries;

    const byState = {};
    districts.forEach((d) => {
      const name = d.properties.st_nm;
      if (!byState[name]) byState[name] = [];
      byState[name].push(d);
    });

    const features = Object.keys(byState).map((stateName) => ({
      type: "Feature",
      geometry: merge(topoData, byState[stateName]),
      properties: { st_nm: stateName },
    }));

    return {
      type: "FeatureCollection",
      features,
    };
  }, [topoData]);

  if (!mergedStates) {
    return (
      <div className="text-gray-500 text-center">
        Loading India Map…
      </div>
    );
  }


  return (
    <ComposableMap
      projection="geoMercator"
      projectionConfig={PROJECTION_CONFIG}
      width={800}
      height={900}
      style={{ width: "100%", height: "auto" }}
    >
      <Geographies geography={mergedStates}>
        {({ geographies }) =>
          geographies.map((geo) => {
            const stateId = geo.properties.st_nm
              .toLowerCase()
              .replace(/\s+/g, "-");

            const isClickable = CLICKABLE_STATES.has(stateId);

            return (
              <Geography
                key={stateId}
                geography={geo}
                fill={stateColors[stateId] || "#d3d3d3"}
                stroke="#000"
                strokeWidth={0.7}

                /*  Click only for allowed states */
                onClick={
                  isClickable
                    ? () => onStateClick(stateId)
                    : undefined
                }

                style={{
                  default: {
                    outline: "none",
                    cursor: isClickable ? "pointer" : "default",
                    opacity: isClickable ? 1 : 0.55,
                  },
                  hover: isClickable
                    ? {
                      fill: "",
                      outline: "none",
                      cursor: "pointer",
                    }
                    : {
                       fill: "",
                      outline: "none",
                      cursor: "default",
                    },
                  pressed: {
                    outline: "none",
                  },
                }}
              />
            );
          })
        }
      </Geographies>
      {Object.entries(STATE_LABELS).map(([id, info]) => (
        <Marker key={id} coordinates={info.coords}>
          <text
            textAnchor="middle"
            alignmentBaseline="middle"
            style={{
              fontFamily: "Inter, Arial",
              fontSize: 11,
              fontWeight: 700,
              fill: "#11161bff",
              pointerEvents: "none",
              textShadow: "0 1px 2px rgba(255,255,255,0.8)",
            }}
          >
            {info.name}
          </text>
        </Marker>
      ))}
    </ComposableMap>
  );
}
