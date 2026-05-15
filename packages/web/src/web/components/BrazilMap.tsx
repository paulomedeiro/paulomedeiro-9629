import { ComposableMap, Geographies, Geography, ZoomableGroup } from "react-simple-maps";
import { useState } from "react";

const GEO_URL = "/brazil-states.json";

const STATE_NAMES: Record<string, string> = {
  AC: "Acre", AL: "Alagoas", AM: "Amazonas", AP: "Amapá", BA: "Bahia",
  CE: "Ceará", DF: "Distrito Federal", ES: "Espírito Santo", GO: "Goiás",
  MA: "Maranhão", MG: "Minas Gerais", MS: "Mato Grosso do Sul",
  MT: "Mato Grosso", PA: "Pará", PB: "Paraíba", PE: "Pernambuco",
  PI: "Piauí", PR: "Paraná", RJ: "Rio de Janeiro", RN: "Rio Grande do Norte",
  RO: "Rondônia", RR: "Roraima", RS: "Rio Grande do Sul",
  SC: "Santa Catarina", SE: "Sergipe", SP: "São Paulo", TO: "Tocantins",
};

function getColor(count: number, max: number): string {
  if (count === 0 || max === 0) return "#1a1a1a";
  const ratio = count / max;
  if (ratio < 0.2) return "#3d0007";
  if (ratio < 0.4) return "#7b0010";
  if (ratio < 0.6) return "#b01320";
  if (ratio < 0.8) return "#d02030";
  return "#e63946";
}

interface Props {
  mapData: Record<string, number>;
}

export default function BrazilMap({ mapData }: Props) {
  const [tooltip, setTooltip] = useState<{ label: string; x: number; y: number } | null>(null);
  const max = Math.max(...Object.values(mapData), 1);

  return (
    <div className="relative w-full" style={{ maxHeight: 500 }}>
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{ scale: 850, center: [-55, -15] }}
        style={{ width: "100%", height: "auto" }}
      >
        <ZoomableGroup>
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const uf = geo.properties.sigla as string;
                const count = mapData[uf] ?? 0;
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={getColor(count, max)}
                    stroke="#0a0a0a"
                    strokeWidth={0.5}
                    style={{
                      default: { outline: "none" },
                      hover: { fill: "#e63946", outline: "none", cursor: "pointer" },
                      pressed: { outline: "none" },
                    }}
                    onMouseEnter={(e) => {
                      setTooltip({
                        label: `${STATE_NAMES[uf] ?? uf}: ${count.toLocaleString("pt-BR")} manifestações`,
                        x: e.clientX,
                        y: e.clientY,
                      });
                    }}
                    onMouseLeave={() => setTooltip(null)}
                  />
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>
      {tooltip && (
        <div
          className="fixed z-50 px-3 py-1.5 text-sm rounded-lg bg-[#1a1a1a] border border-[#333] text-white pointer-events-none"
          style={{ left: tooltip.x + 12, top: tooltip.y - 36 }}
        >
          {tooltip.label}
        </div>
      )}
    </div>
  );
}
