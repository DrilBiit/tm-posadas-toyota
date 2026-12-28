import { VehicleBodyType } from "@/data/tmsa";

interface VehicleSilhouetteProps {
  bodyType: VehicleBodyType;
  tone?: "light" | "dark";
  accentRed?: boolean;
  className?: string;
}

/**
 * Clean architectural automotive side-profile silhouettes for studio placeholder cards.
 * Guarantees crisp rendering with zero broken image links or mismatched model photos.
 */
export function VehicleSilhouette({
  bodyType,
  tone = "light",
  accentRed = false,
  className = "h-full w-full",
}: VehicleSilhouetteProps) {
  const bodyStroke = tone === "light" ? "#1E222B" : "#F5F6F8";
  const bodyFill =
    tone === "light" ? "rgba(11,12,14,0.06)" : "rgba(255,255,255,0.08)";
  const glassFill =
    tone === "light" ? "rgba(11,12,14,0.12)" : "rgba(255,255,255,0.16)";
  const wheelFill = tone === "light" ? "#111318" : "#0B0C0E";
  const rimStroke = accentRed
    ? "#EB0A1E"
    : tone === "light"
      ? "#D4D7DE"
      : "rgba(255,255,255,0.65)";

  const accentStroke = accentRed ? "#EB0A1E" : bodyStroke;

  const renderShape = () => {
    switch (bodyType) {
      case "pickup":
      case "pickup-gr":
        return (
          <>
            {/* Cargo bed & double cab */}
            <path
              d="M28 96 L36 74 L92 74 L106 50 Q111 45 120 45 L178 45 Q189 45 198 54 L218 72 L262 76 Q272 78 274 88 L274 99 L246 101 A22 22 0 0 0 202 101 L108 101 A22 22 0 0 0 64 101 L32 101 Q26 101 28 96 Z"
              fill={bodyFill}
              stroke={bodyStroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Cabin windows */}
            <path
              d="M113 71 L122 52 L176 52 Q184 52 190 58 L206 71 Z"
              fill={glassFill}
              stroke={bodyStroke}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <line x1="150" y1="52" x2="150" y2="71" stroke={bodyStroke} strokeWidth="1.5" />
            {/* GR Sport accent stripe aligned cleanly between wheel arches */}
            {bodyType === "pickup-gr" && (
              <path
                d="M114 86 L196 86 M36 86 L62 86 M250 86 L269 87"
                stroke="#EB0A1E"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            )}
            {/* Headlight & taillight cues */}
            <line x1="258" y1="81" x2="270" y2="83" stroke={accentStroke} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="30" y1="81" x2="36" y2="81" stroke="#EB0A1E" strokeWidth="2.5" strokeLinecap="round" />
            {/* Wheels */}
            <circle cx="86" cy="101" r="18" fill={wheelFill} />
            <circle cx="86" cy="101" r="9.5" fill="none" stroke={rimStroke} strokeWidth="2" />
            <circle cx="224" cy="101" r="18" fill={wheelFill} />
            <circle cx="224" cy="101" r="9.5" fill="none" stroke={rimStroke} strokeWidth="2" />
          </>
        );

      case "offroad":
        return (
          <>
            <path
              d="M34 96 L42 54 Q45 45 56 44 L174 44 Q186 44 196 54 L216 71 L260 76 Q270 78 272 88 L272 99 L246 101 A22 22 0 0 0 202 101 L108 101 A22 22 0 0 0 64 101 L38 101 Q31 101 34 96 Z"
              fill={bodyFill}
              stroke={bodyStroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M52 69 L57 52 L173 52 Q182 52 189 58 L204 69 Z"
              fill={glassFill}
              stroke={bodyStroke}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <line x1="104" y1="52" x2="104" y2="69" stroke={bodyStroke} strokeWidth="1.5" />
            <line x1="150" y1="52" x2="150" y2="69" stroke={bodyStroke} strokeWidth="1.5" />
            <line x1="255" y1="81" x2="268" y2="83" stroke={bodyStroke} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="36" y1="78" x2="43" y2="78" stroke="#EB0A1E" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="86" cy="101" r="18" fill={wheelFill} />
            <circle cx="86" cy="101" r="9.5" fill="none" stroke={rimStroke} strokeWidth="2" />
            <circle cx="224" cy="101" r="18" fill={wheelFill} />
            <circle cx="224" cy="101" r="9.5" fill="none" stroke={rimStroke} strokeWidth="2" />
          </>
        );

      case "suv":
      case "suv-compact": {
        const rearX = bodyType === "suv-compact" ? 56 : 42;
        const rearW = bodyType === "suv-compact" ? 250 : 266;
        return (
          <>
            <path
              d={`M${rearX} 96 L${rearX + 12} 66 Q${rearX + 22} 48 ${rearX + 44} 46 L166 46 Q184 46 198 58 L216 71 L${rearW - 12} 76 Q${rearW} 78 ${rearW + 2} 88 L${rearW + 2} 99 L240 101 A21 21 0 0 0 198 101 L110 101 A21 21 0 0 0 68 101 L${rearX + 4} 101 Q${rearX - 2} 101 ${rearX} 96 Z`}
              fill={bodyFill}
              stroke={bodyStroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d={`M${rearX + 26} 70 Q${rearX + 34} 54 ${rearX + 48} 54 L165 54 Q179 54 191 62 L203 70 Z`}
              fill={glassFill}
              stroke={bodyStroke}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <line x1="142" y1="54" x2="142" y2="70" stroke={bodyStroke} strokeWidth="1.5" />
            <line x1={rearW - 16} y1="81" x2={rearW - 4} y2="83" stroke={accentStroke} strokeWidth="2.5" strokeLinecap="round" />
            <line x1={rearX + 4} y1="78" x2={rearX + 12} y2="78" stroke="#EB0A1E" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="89" cy="101" r="17" fill={wheelFill} />
            <circle cx="89" cy="101" r="9" fill="none" stroke={rimStroke} strokeWidth="2" />
            <circle cx="219" cy="101" r="17" fill={wheelFill} />
            <circle cx="219" cy="101" r="9" fill="none" stroke={rimStroke} strokeWidth="2" />
          </>
        );
      }

      case "van":
        return (
          <>
            <path
              d="M30 98 L30 42 Q30 34 40 34 L208 34 Q224 34 236 48 L258 72 L268 78 Q274 82 274 90 L274 100 L246 102 A20 20 0 0 0 206 102 L104 102 A20 20 0 0 0 64 102 L34 102 Q30 102 30 98 Z"
              fill={bodyFill}
              stroke={bodyStroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M196 42 L212 42 Q222 42 230 52 L246 69 L196 69 Z"
              fill={glassFill}
              stroke={bodyStroke}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <rect x="44" y="42" width="140" height="27" rx="3" fill={glassFill} opacity="0.5" stroke={bodyStroke} strokeWidth="1.3" />
            <line x1="112" y1="42" x2="112" y2="96" stroke={bodyStroke} strokeWidth="1.4" opacity="0.45" />
            <line x1="256" y1="84" x2="270" y2="85" stroke={bodyStroke} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="30" y1="80" x2="36" y2="80" stroke="#EB0A1E" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="84" cy="102" r="16.5" fill={wheelFill} />
            <circle cx="84" cy="102" r="8.5" fill="none" stroke={rimStroke} strokeWidth="2" />
            <circle cx="226" cy="102" r="16.5" fill={wheelFill} />
            <circle cx="226" cy="102" r="8.5" fill="none" stroke={rimStroke} strokeWidth="2" />
          </>
        );

      case "hatch":
        return (
          <>
            <path
              d="M52 97 L62 66 Q72 48 94 47 L166 47 Q184 47 198 59 L214 72 L248 77 Q258 79 260 88 L260 99 L236 101 A19 19 0 0 0 198 101 L110 101 A19 19 0 0 0 72 101 L56 101 Q50 101 52 97 Z"
              fill={bodyFill}
              stroke={bodyStroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M78 70 Q86 55 98 55 L164 55 Q177 55 188 62 L201 70 Z"
              fill={glassFill}
              stroke={bodyStroke}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <line x1="138" y1="55" x2="138" y2="70" stroke={bodyStroke} strokeWidth="1.5" />
            <line x1="244" y1="83" x2="256" y2="85" stroke={accentStroke} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="56" y1="80" x2="64" y2="80" stroke="#EB0A1E" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="91" cy="101" r="16" fill={wheelFill} />
            <circle cx="91" cy="101" r="8.5" fill="none" stroke={rimStroke} strokeWidth="2" />
            <circle cx="217" cy="101" r="16" fill={wheelFill} />
            <circle cx="217" cy="101" r="8.5" fill="none" stroke={rimStroke} strokeWidth="2" />
          </>
        );

      case "sedan":
      default:
        return (
          <>
            <path
              d="M34 96 L40 76 L72 72 L106 49 Q116 45 130 45 L168 45 Q184 45 198 57 L218 72 L258 76 Q268 78 270 88 L270 99 L244 101 A19 19 0 0 0 206 101 L104 101 A19 19 0 0 0 66 101 L38 101 Q32 101 34 96 Z"
              fill={bodyFill}
              stroke={bodyStroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M84 71 L110 53 Q118 51 128 51 L166 51 Q178 51 189 59 L204 71 Z"
              fill={glassFill}
              stroke={bodyStroke}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <line x1="142" y1="51" x2="142" y2="71" stroke={bodyStroke} strokeWidth="1.5" />
            <line x1="252" y1="82" x2="265" y2="84" stroke={accentStroke} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="36" y1="80" x2="43" y2="80" stroke="#EB0A1E" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="85" cy="101" r="16" fill={wheelFill} />
            <circle cx="85" cy="101" r="8.5" fill="none" stroke={rimStroke} strokeWidth="2" />
            <circle cx="225" cy="101" r="16" fill={wheelFill} />
            <circle cx="225" cy="101" r="8.5" fill="none" stroke={rimStroke} strokeWidth="2" />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 304 132"
      fill="none"
      aria-hidden="true"
      className={className}
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Subtle studio floor reflection shadow */}
      <ellipse
        cx="152"
        cy="118"
        rx="116"
        ry="5.5"
        fill={tone === "light" ? "rgba(11,12,14,0.12)" : "rgba(0,0,0,0.45)"}
      />
      {renderShape()}
    </svg>
  );
}
