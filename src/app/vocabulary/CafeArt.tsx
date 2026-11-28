import { useId } from "react";
import type { Ingredient } from "../../content/cafeShift";
import type { CafeState } from "../../typing/CafeShift";

const toppingInk = "#593d2c";
const toppingColors: Record<Ingredient, string> = {
  cheese: "#ffd45b", tomato: "#ed6752", lettuce: "#79b756", cucumber: "#a8ca78",
  egg: "#fff4d9", mushroom: "#c69b77", onion: "#cf92bb", olives: "#51604a", avocado: "#c7da69", pepper: "#e78b43",
};

function Topping({ item }: { item: Ingredient }) {
  const fill = toppingColors[item];
  switch (item) {
    case "cheese": return <g fill={fill}><path d="M-19 10-13-14 21-7 15 15Z" /><path d="M-19 10 15 15 21-7V0L16 19-19 14Z" fill="#e1a13c" /><g fill="#e5a63e" stroke="none"><circle cx="-7" cy="-4" r="3" /><circle cx="10" cy="6" r="3.6" /><circle cx="5" cy="-5" r="1.6" /></g></g>;
    case "tomato": return <g><ellipse cy="3" rx="19" ry="15" fill="#ab4134" /><ellipse cy="-1" rx="19" ry="14" fill={fill} /><path d="M-14-2Q-6-10 0-4Q6-11 14-3Q10 5 3 3Q-3 10-11 5Z" fill="#f99169" stroke="none" /><path d="m-9-4 3 2m9-4 4-2m-10 10-3 2m13-2 4-1" stroke="#ffe0a5" strokeWidth="2" /></g>;
    case "lettuce": return <g><path d="M-18 10Q-26 0-17-3Q-23-13-10-12Q-5-23 3-14Q12-20 17-10Q26-7 19 0Q25 7 14 9Q15 18 4 15Q-5 24-10 15Q-19 18-18 10Z" fill={fill} /><path d="M-13 11 12-8M-6 6l-4-13M1 3l13 2M4-2l-1-8" stroke="#e0eaa1" strokeWidth="2" /></g>;
    case "cucumber": return <g><ellipse cy="1" rx="18" ry="15" fill="#42794b" /><ellipse cy="-2" rx="16" ry="12" fill={fill} /><ellipse cy="-2" rx="10" ry="7" fill="#cddf9b" stroke="none" /><path d="m-6 0 2-3m5-2 1 3m5 1-2 2m-5 0-1 3" stroke="#fff1bf" strokeWidth="2" /></g>;
    case "egg": return <g><path d="M-20 1Q-19-14 0-15Q17-10 19 0Q22 14 5 15Q-15 17-20 1Z" fill={fill} /><circle cx="1" cy="0" r="8" fill="#ffd04b" /><path d="M-4-3q2-3 6-3" stroke="#fff0a3" strokeWidth="2" /></g>;
    case "mushroom": return <g><path d="m-5 0-3 12q6 5 14 1L5 0" fill="#f0ceaa" /><path d="M-19-1Q-18-16 0-16Q16-16 19-1Q12 5 0 4Q-12 5-19-1Z" fill={fill} /><path d="M-14 0Q0-5 14 0M-12-7q5-5 11-5" fill="none" stroke="#845f49" /></g>;
    case "onion": return <g fill="none"><ellipse rx="20" ry="13" fill="#eed0e4" /><ellipse rx="16" ry="10" stroke="#a45989" strokeWidth="3" /><ellipse rx="8" ry="5" stroke="#b8699a" strokeWidth="2" /><path d="M-14 6Q-4 12 7 8" stroke={fill} /></g>;
    case "olives": return <g fill={fill} strokeWidth="2.7"><ellipse cx="-8" cy="-3" rx="10" ry="8" /><ellipse cx="9" cy="5" rx="9" ry="7" /><ellipse cx="-8" cy="-3" rx="3.4" ry="2.6" fill="#eee0b1" /><ellipse cx="9" cy="5" rx="3" ry="2.3" fill="#eee0b1" /></g>;
    case "avocado": return <g><path d="M-19 8Q-17-7-1-13Q14-14 21-4Q7-7 0 4Q-6 14-19 8Z" fill="#659548" /><path d="M-16 6Q-9-14 16-7Q4-7-1 2Q-8 12-16 6Z" fill={fill} /><path d="M-13 4Q-10-2-5-4" stroke="#e8eda7" fill="none" /></g>;
    case "pepper": return <g><path d="M-19 2Q-22-10-9-10Q-1-16 6-9Q20-11 20 0Q19 12 8 9Q2 16-6 10Q-17 12-19 2ZM-13 1Q-11 7-6 4Q0 11 6 4Q15 8 14 0Q14-5 6-4Q0-10-5-4Q-14-6-13 1Z" fill={fill} fillRule="evenodd" /><path d="M-17-1q1-6 7-6M8-7q7-2 10 4" stroke="#ffd094" fill="none" /></g>;
  }
}

export function PantryArt({ item }: { item: Ingredient }) {
  return <svg viewBox="-25 -23 50 46" aria-hidden="true" stroke={toppingInk} strokeWidth="1.6" strokeLinejoin="round"><Topping item={item} /></svg>;
}

const profiles = [
  ["#f3c5a1", "#28282a", "#a94540", "#f4d78c", "bun"], ["#cf9062", "#50302a", "#375d6e", "#b9d7da", "cap"],
  ["#f4c9a3", "#672f21", "#698454", "#e9d8a0", "bob"], ["#a96946", "#302320", "#d78d50", "#efd0ad", "curls"],
  ["#edb695", "#8e4831", "#4b7678", "#d5dfbf", "hat"], ["#b6795b", "#3a292c", "#714467", "#e6c5b9", "crest"],
  ["#f6cfaa", "#63402c", "#bf6250", "#f4dea2", "glasses"], ["#dba178", "#292829", "#356953", "#b8d9cc", "braids"],
  ["#c08758", "#4e3627", "#4b6b8d", "#c5dbdc", "beard"], ["#e9ba96", "#654330", "#886336", "#ecd2aa", "scarf"],
  ["#f0b78f", "#743925", "#417873", "#bce0d6", "sweep"], ["#9e614a", "#2d2426", "#754562", "#e9cfdb", "wrap"],
] as const;

export function CafePortrait({ index, served = false }: { index: number; served?: boolean }) {
  const [skin, hair, coat, backdrop, feature] = profiles[index];
  return <svg viewBox="0 0 64 64" aria-hidden="true" className="cafe-portrait" style={{ background: backdrop }} stroke="#48322b" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round">
    <path d="M4 64Q6 49 24 46L39 46Q57 49 61 64" fill={coat} />
    {feature === "bun" && <circle cx="44" cy="14" r="10" fill={hair} />}
    {(feature === "bob" || feature === "braids" || feature === "wrap") && <path d="M12 46 14 23Q15 9 32 9Q51 8 51 25L54 48Q32 56 12 46Z" fill={feature === "wrap" ? coat : hair} />}
    <path d="M26 42V51Q32 56 39 51V42" fill={skin} />
    <path d="M18 30Q12 24 13 33Q13 37 19 38M46 30Q52 24 51 33Q51 37 45 38" fill={skin} />
    <path d="M17 26Q17 12 32 12Q48 11 48 26L46 37Q44 47 32 49Q19 46 18 36Z" fill={skin} />
    <path d={feature === "crest" ? "M16 29Q9 11 25 9L35 4 34 10 48 8 45 14Q52 19 48 28L41 19 26 22 20 28Z" :
      feature === "sweep" ? "M17 30Q9 13 25 10Q40 2 50 17L48 28 42 17Q30 29 19 25Z" :
      feature === "wrap" ? "M16 30Q11 15 25 10Q42 3 49 19L49 30 43 22 36 16 22 22 19 34Z" :
      "M16 28Q10 11 29 9Q49 6 50 26L45 28 41 18Q32 25 21 21L19 30Z"} fill={feature === "wrap" ? coat : hair} />
    {feature === "curls" && <g fill={hair}>{[17, 24, 31, 38, 45].map((x, n) => <circle key={x} cx={x} cy={n % 2 ? 14 : 17} r="6" />)}</g>}
    {feature === "cap" && <path d="M15 20Q13 9 27 7Q46 5 49 17L57 20Q58 23 49 23L25 19Z" fill={coat} />}
    {feature === "hat" && <path d="M11 21H52L49 17H44L40 7H23L19 17H15Z" fill="#ead89b" />}
    {feature === "braids" && <path d="m15 28-4 24 6 5 5-30m25 2 6 25-6 4-6-22" fill={hair} />}
    {feature === "scarf" && <path d="M16 29Q11 13 24 8L41 9 51 22 47 28 41 16 23 15Z M22 45Q32 49 42 43L47 52 39 57 35 62 29 55 21 55Z" fill="#bd714f" />}
    {feature === "beard" && <path d="M18 34Q24 42 32 39Q40 42 46 34Q46 48 32 50Q20 48 18 34Z" fill={hair} />}
    <path d="M24 28h3m11 0h3" opacity=".55" />
    <g fill="#342722" stroke="none"><circle cx="25.5" cy="32" r="1.65" /><circle cx="39.5" cy="32" r="1.65" /></g>
    {feature === "glasses" && <path d="M19 29h11v8H19zM35 29h11v8H35zM30 32h5" fill="none" stroke="#4e627a" />}
    <path d={served ? "M27 38q5 4 11 0q-2 7-6 6q-3 0-5-6Z" : "M28 39q4 3 9 0"} stroke={feature === "beard" ? "#e8ba94" : undefined} fill={served ? "#fff5dc" : "none"} />
  </svg>;
}

const bread = "M-82-41Q-86-64-60-66H55Q83-66 84-44L82 46Q81 64 60 65H-62Q-83 64-83 46Z";
// All food is drawn on the same plane. The cut follows x = 0 on that plane.
const projected = "matrix(.866 .5 -.866 .5 0 0)";
const crumbs = [[-56,-40],[-39,28],[-19,-47],[12,48],[36,-36],[53,14],[61,40],[-65,15],[-8,5],[22,-8],[58,-10],[-23,46]];
const fillings: Record<Ingredient, readonly (readonly [number, number, number, number])[]> = {
  cheese: [[0, 0, 1, 0]],
  lettuce: [[-43,-25,1.8,-13],[14,-25,1.9,18],[48,12,1.5,48],[-29,19,2,35],[16,34,1.6,-20]],
  tomato: [[-46,-13,1.44,-12],[0,-29,1.57,8],[37,2,1.42,55],[-18,26,1.55,18]],
  cucumber: [[-35,-39,1.15,20],[38,-37,1.13,48],[-58,21,1.15,4],[5,13,1.3,-30],[39,38,1.18,36]],
  egg: [[-26,-10,1.26,-26],[32,21,1.35,17]],
  mushroom: [[-47,-19,1.12,24],[8,-38,1.16,-27],[40,18,1.11,28],[-29,39,1.23,-18]],
  onion: [[-19,-33,1.15,24],[32,-16,1.25,-35],[-36,14,1.03,18],[13,36,1.22,24]],
  avocado: [[-33,10,1.35,40],[-7,-6,1.6,48],[18,-23,1.32,50],[40,-35,1.16,58]],
  pepper: [[-47,-27,1.16,-30],[-22,24,1.3,20],[12,7,1.28,-41],[49,-13,1.02,27]],
  olives: [[-49,7,.87,25],[8,-48,.85,-31],[54,17,.96,41],[-16,34,.92,19]],
};
const fillingOrder = Object.keys(fillings) as Ingredient[];
type Portion = 0 | 1 | 2;

function CheeseSheet() {
  return <g>
    <path d="M-75-52-20-56 19-53 70-57 76-18 72 17 77 53 36 56 8 52-29 57-73 53-77 5Z" fill="#ffd45b" />
    <path d="M-70 51-74 5-72-48-19-52 19-49 67-53" fill="none" stroke="#fff09c" strokeWidth="2" />
    <path d="M-73 53-29 57 8 52 36 56 77 53L76 57 36 60 8 56-29 61-72 57Z" fill="#dda23c" />
    <g fill="#eab445" stroke="none">
      <ellipse cx="-45" cy="-21" rx="6" ry="4" /><ellipse cx="3" cy="-29" rx="4" ry="3" />
      <ellipse cx="-22" cy="32" rx="5" ry="4" /><ellipse cx="45" cy="23" rx="7" ry="4" />
    </g>
  </g>;
}

function FillingSurface({ item, animated }: { item: Ingredient; animated: boolean }) {
  return <g className={animated ? "cafe-settle" : undefined} stroke={toppingInk} strokeWidth="1.25" strokeLinejoin="round">
    {fillings[item].map(([x, y, scale, angle]) =>
      <g key={x} data-filling={item} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
        {item === "cheese" ? <CheeseSheet /> : <Topping item={item} />}
      </g>)}
  </g>;
}

export function SandwichArt({ state, motion }: { state: CafeState; motion: Ingredient | "serve" | null }) {
  const id = useId();
  const portions = state.split ? [1, 2] as const : [0] as const;
  const selected = fillingOrder.filter(item => state.ingredients.includes(item));
  const stackHeight = selected.length * 3;
  return <svg viewBox="0 0 400 246" className="cafe-sandwich" role="img"
    aria-label={state.packed ? `כריך חצוי, חצי ${state.packed} ארוז` : state.split ? "כריך חצוי על הקרש" : "כריך על קרש ההכנה"}>
    <defs>
      <linearGradient id={`${id}-board`} x2="1" y2="1"><stop stopColor="#eed0a0" /><stop offset="1" stopColor="#bd8559" /></linearGradient>
      <clipPath id={`${id}-first`}><rect x="-140" y="-100" width="140" height="210" /></clipPath>
      <clipPath id={`${id}-second`}><rect y="-100" width="140" height="210" /></clipPath>
      <clipPath id={`${id}-bread`}><path d={bread} /></clipPath>
    </defs>
    <rect x="13" y="35" width="374" height="199" rx="29" fill="#774b37" />
    <rect x="13" y="27" width="374" height="200" rx="29" fill={`url(#${id}-board)`} stroke="#704b35" strokeWidth="2" />
    <path d="M32 74Q143 62 367 73M32 191q128-13 336 0M40 204q98-8 151-4m93-78 79-5M52 49q111-7 240 0" fill="none" stroke="#956044" opacity=".36" strokeWidth="2" />
    <ellipse cx="201" cy="141" rx="157" ry="73" fill="#a46b49" opacity=".35" />
    <g>
      <ellipse cx="199" cy="133" rx="153" ry="76" fill="#8eafa0" stroke="#455d52" strokeWidth="2" />
      <ellipse cx="199" cy="127" rx="153" ry="74" fill="#fcf1d7" stroke="#55796c" strokeWidth="2" />
      <ellipse cx="199" cy="127" rx="137" ry="63" fill="#f5dfbc" stroke="#b5aa81" strokeWidth="2" />
      <path d="M63 133Q53 77 147 67" fill="none" stroke="#fff9e9" strokeWidth="4" strokeLinecap="round" />
    </g>
    <g className={motion === "serve" ? "cafe-deliver" : undefined}>
      {portions.map(half => {
        const clip = half ? `url(#${id}-${half === 1 ? "first" : "second"})` : undefined;
        const packed = state.packed === half;
        const offset = half === 1 ? -10 : half === 2 ? 10 : 0;
        return <g key={half} transform={`translate(${200 + offset} ${133 + offset * .38})`}>
          {packed ? <Package half={half} clip={clip} height={stackHeight} /> : <>
            <BreadLayer toasted={state.toasted} clip={clip} half={half} />
            {selected.map((item, index) =>
              <g key={item} transform={`translate(0 ${-3 * (index + 1)})`}>
                <LayerEdge half={half} color={toppingColors[item]} thickness={4} />
              </g>)}
            {state.served
              ? <g transform={`translate(0 ${-stackHeight - 9})`}>
                <BreadLayer toasted={state.toasted} clip={clip} half={half} />
              </g>
              : <g transform={`translate(0 ${-stackHeight})`}>
                <g transform={projected}><g clipPath={clip}>
                  <g clipPath={`url(#${id}-bread)`}>
                    {selected.map(item => <FillingSurface key={item} item={item} animated={motion === item} />)}
                  </g>
                </g></g>
              </g>}
          </>}
        </g>;
      })}
    </g>
  </svg>;
}

function LayerEdge({ half, color, thickness: h }: { half: Portion; color: string; thickness: number }) {
  // Extruding by (h, h) moves the underside directly down on the projected plane.
  const right = "M84-44 82 46Q81 64 60 65";
  const lowerRight = `Q${81 + h} ${64 + h} ${82 + h} ${46 + h}L${84 + h} ${-44 + h}`;
  const left = "H-62Q-83 64-83 46";
  const lowerLeft = `L${-83 + h} ${46 + h}Q${-83 + h} ${64 + h} ${-62 + h} ${65 + h}`;
  const d = half === 1
    ? `M0-66V65${left}${lowerLeft}H${h}V${-66 + h}Z`
    : half === 2
      ? `${right}H0L${h} ${65 + h}H${60 + h}${lowerRight}Z`
      : `${right}${left}${lowerLeft}H${60 + h}${lowerRight}Z`;
  return <path transform={projected} d={d} fill={color} stroke="#794d35" strokeWidth=".8" strokeLinejoin="round" />;
}

function Package({ half, clip, height }: { half: Portion; clip?: string; height: number }) {
  const side = half === 1 ? -1 : 1;
  const twineX = .866 * (side * 39 - 65);
  const twineY = .5 * (side * 39 + 65);
  return <g transform={`translate(0 ${-height - 10})`}>
    <LayerEdge half={half} color="#c39160" thickness={height + 21} />
    <path d={`M${twineX} ${twineY}v${height + 21}`} stroke="#925d44" strokeWidth="2.5" />
    <g transform={projected}><g clipPath={clip} stroke="#9a694d" strokeWidth="1.6" strokeLinejoin="round">
      <path d={bread} fill="#f1d6a1" />
      <path d={`M0 -64 ${side * 33} -25 ${side * 77} -31M0 64 ${side * 35} 23 ${side * 76} 44`} fill="none" />
      <path d={`M${side * 39}-66V65M${side * 83} 1H0`} stroke="#925d44" strokeWidth="4" />
      <g transform={`translate(${side * 39} 1)`}>
        <path d="M0 0Q-25-16-14-21Q-4-25 0 0Q3-24 15-20Q26-13 0 0L-11 16M0 0 12 12" fill="none" stroke="#925d44" strokeWidth="3" />
        <circle r="3" fill="#925d44" />
      </g>
    </g></g>
    {half === 1 && <path d="M57.16-33-56.29 32.5" stroke="#a57250" strokeWidth="1.4" />}
  </g>;
}

function BreadLayer({ toasted, clip, half }: { toasted: boolean; clip?: string; half: Portion }) {
  return <>
    <LayerEdge half={half} color={toasted ? "#874a2a" : "#b97943"} thickness={10} />
    {half === 1 && <g>
      <path d="M57.16-33-56.29 32.5v10L57.16-23Z" fill={toasted ? "#dca166" : "#f0c486"} stroke="#935d35" strokeWidth="1" />
      <path d="m41-20-2 1m-17 10-2 1m-23 12-2 1m-18 12-3 1m-17 9-2 1" stroke="#a77048" strokeWidth="1.4" strokeLinecap="round" />
    </g>}
    <g transform={projected}><g clipPath={clip} strokeLinejoin="round">
      <path d={bread} fill={toasted ? "#d58a47" : "#f3c987"} stroke={toasted ? "#8d4c28" : "#c58b50"} strokeWidth="5" />
      <path d="M-77 35v-73q-3-20 20-20H51" fill="none" stroke={toasted ? "#edb372" : "#ffe0a9"} strokeWidth="2.5" />
      {crumbs.map(([x, y], n) => <ellipse key={x + ":" + y} cx={x} cy={y} rx={n % 3 + 1} ry={n % 2 + 1} fill={toasted ? "#a65e32" : "#d2a065"} />)}
      {toasted && <path d="M-66-23H66M-70 2H69M-67 27H67" stroke="#8f4d2b" opacity=".72" strokeWidth="5" strokeLinecap="round" />}
    </g></g>
  </>;
}

export function CafeToolIcon({ kind }: { kind: "toast" | "split" | "join" | "pack" | "unpack" }) {
  const paths = {
    toast: "M4 11h14a3 3 0 0 1 3 3v5H2v-5a3 3 0 0 1 2-3Zm3 0V8a2 2 0 0 1 0-4h8a2 2 0 0 1 0 4v3m1 4h2M5 19v2m13-2v2",
    split: "M3 17 16 4l4 1-9 13-5 3-3-4Zm4-4 4 4m5-3 5 2m-6 2 3 4",
    join: "M3 5h8L3 17Zm18 2v12h-8Zm-13 8 3-1-1 3m6-8-3 1 1-3",
    pack: "m2 8 10-5 10 5v9l-10 5-10-5Zm0 0 10 5 10-5m-10 5v9M7 5l10 6v4",
    unpack: "m3 10 9 4 9-4v8l-9 4-9-4Zm0 0L1 5l8 3 3 6 3-6 8-3-2 5m-9 4v8",
  };
  return <svg className="cafe-tool-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[kind]} /></svg>;
}

export function CafeIcon({ kind, muted = false }: { kind: "music" | "effects" | "help" | "pause" | "exit"; muted?: boolean }) {
  const paths = {
    music: "M9 17V5l11-2v12M9 17c0 3-6 4-6 1s6-4 6-1Zm11-2c0 3-6 4-6 1s6-4 6-1Z",
    effects: "M3 9h4l5-4v14l-5-4H3zM16 9q4 3 0 6m2-9q8 6 0 12",
    help: "M8 8a4 4 0 1 1 6 4c-1.4.7-2 1.5-2 3m0 4h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
    pause: "M8 5v14m8-14v14",
    exit: "M11 4H4v16h7m3-13 5 5-5 5m-6-5h11",
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[kind]} opacity={muted ? .46 : 1} />
    {muted && <path d="M4 21 21 4" />}
  </svg>;
}
