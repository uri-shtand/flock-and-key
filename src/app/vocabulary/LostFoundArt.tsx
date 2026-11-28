import { useId } from "react";
import { supportedDetails, type Detail, type Shape } from "../../content/lostFound";
import type { LostClueKind } from "../../typing/LostFound";

export function ObjectArt({ shape, detail, fill, highlight }: {
  shape: Shape; detail: Detail; fill: string; highlight?: LostClueKind[];
}) {
  const pattern = useId();
  const pigment = useId();
  const star = <path className="lost-feature" d="M85 37L90 48L103 49L94 58L96 71L85 65L74 71L76 58L67 49L80 48Z" fill="#ffdb83" />;
  const pocket = <g><circle className="lost-feature" cx="85" cy="92" r="24" fill="#fff0bb" />
    <path d="M69 83H101M99 83V91" fill="none" /></g>;
  const buckle = <g>
    <path d="M33 65H98V82H32Z" fill="#674535" />
    <rect className="lost-feature" x="64" y="62" width="24" height="23" rx="4" fill="#ffdc78" />
    <path d="M70 69H82V78H70Z" fill="#674535" />
  </g>;
  let object;
  switch (shape) {
    case "scarf":
      object = <>
        <path d="M38 47V62M52 47V62M66 47V62M80 47V62M83 122V138M97 122V138M111 122V138M125 122V138" stroke={fill} strokeWidth="6" />
        <path className="lost-colored-body" d="M29 24Q42 15 60 21L114 32Q137 37 136 59L132 125H76L82 66Q82 55 68 52L29 48Z" fill={`url(#${pattern})`} />
        <path d="M79 51Q99 51 114 60" fill="none" strokeOpacity=".45" />
      </>;
      break;
    case "bag":
      object = <>
        <path d="M59 37V30C59 10 111 10 111 30V37" fill="none" strokeWidth="8" />
        <path className="lost-colored-body" d="M42 59Q42 28 70 28H100Q128 28 129 59L136 115Q135 130 120 131H50Q34 130 35 114Z" />
        <path d="M47 55Q80 41 119 55M48 72L45 109M121 72L125 109" fill="none" stroke="#fff7de" strokeOpacity=".58" />
        {detail === "round" && pocket}
        {detail === "square" && <g><rect className="lost-feature" x="61" y="68" width="48" height="48" rx="3" fill="#fff0bb" />
          <path d="M67 83H103M101 83V91" fill="none" /></g>}
        {detail === "star" && <g transform="translate(0 41)">{star}</g>}
        {detail === "buckle" && <g transform="translate(10 12)">{buckle}</g>}
      </>;
      break;
    case "jacket":
      object = <>
        <path d="M60 27L80 22H92L110 27L135 46L157 105L134 115L116 78L119 132H50L54 78L36 115L13 105L35 46Z" />
        <path d="M67 25L85 46L103 25M85 46V132" fill="none" stroke="#fff7de" />
        <g transform="translate(50 30) scale(.68)">{pocket}</g>
      </>;
      break;
    case "cane":
      object = <>
        <path d="M60 43V34C60 6 111 6 111 34V131" fill="none" stroke="#45333a" strokeWidth="14" />
        <path className="lost-feature" d="M60 43V34C60 6 111 6 111 34" fill="none" stroke={fill} strokeWidth="9" />
        <path d="M111 34V130" fill="none" stroke={fill} strokeWidth="9" />
        <path d="M111 126V132" fill="none" stroke="#45333a" strokeWidth="12" />
      </>;
      break;
    case "mug":
      object = <>
        <path className="lost-feature" d="M117 61H137C159 61 157 108 120 108V95C141 95 147 74 133 74H117Z" />
        <path d="M29 49H123L115 111Q111 130 77 130Q42 130 38 111Z" />
        <ellipse cx="76" cy="49" rx="47" ry="12" fill="#fff0bb" />
        <path d="M49 75L54 108" fill="none" stroke="#fff7de" />
      </>;
      break;
    case "umbrella":
      object = <>
        <path className="lost-feature" d={detail === "curved" ? "M85 67V117C85 137 113 138 113 117" : "M85 67V133"} fill="none" strokeWidth="8" />
        <path d="M85 18V10" fill="none" strokeWidth="5" />
        <path className="lost-colored-body" d="M14 72Q25 18 85 18Q144 18 156 72Q135 59 119 73Q101 59 85 73Q68 59 50 73Q32 59 14 72Z" />
        <path d="M50 71Q59 32 85 18Q110 32 119 71" fill="none" stroke="#fff6d7" strokeOpacity=".7" />
      </>;
      break;
    case "hat":
      object = <>
        <path className="lost-colored-body" d="M40 91Q35 42 52 32Q79 20 113 30Q130 37 130 91Z" />
        <path d="M41 77Q86 91 130 77L133 98H38Z" fill="#443444" />
        <path d="M39 90Q84 104 131 89Q168 95 150 111Q125 136 65 126Q6 121 15 106Q18 97 39 90Z" />
        {detail === "star" ? star : <path className="lost-feature" d="M85 66C62 52 68 36 79 42L85 47L91 42C102 36 108 52 85 66Z" fill="#ffdb83" />}
      </>;
      break;
    case "bottle":
      object = <>
        {detail === "handle" && <path className="lost-feature" d="M106 57H128Q145 57 145 72V96Q145 109 130 109H114V97H128Q133 97 133 92V76Q133 69 126 69H106Z" />}
        <path className="lost-colored-body" d="M65 39V28H101V39Q101 45 111 49Q123 54 123 69V115Q123 130 109 130H57Q43 130 43 115V69Q43 54 55 49Q65 45 65 39Z" />
        <rect x="61" y="17" width="44" height="17" rx="4" fill="#453d42" />
        <path d="M54 68H112M54 108H112M61 76V99" fill="none" stroke="#fff7dd" strokeOpacity=".65" />
      </>;
      break;
    case "boot":
      object = <>
        <path className="lost-colored-body" d="M34 24H95L100 79Q102 91 122 95Q143 98 143 118H29Z" />
        <path d="M29 114Q77 124 143 113V129Q94 135 29 129Z" fill="#4c3841" />
        <path d="M36 34H91M45 44L42 99Q64 105 84 100" fill="none" stroke="#fff7dd" strokeOpacity=".65" />
        {detail === "buckle" ? buckle : <path d="M72 51L95 59L71 67L96 75L70 83M72 51Q57 47 67 41Q75 41 78 53Q89 39 95 46Q99 53 78 53" fill="none" stroke="#fff0bb" strokeWidth="4" />}
      </>;
      break;
  }
  if (!(supportedDetails[shape] as readonly Detail[]).includes(detail)) return null;
  return <svg viewBox="0 0 170 150" aria-hidden="true" data-highlight={highlight?.join(" ")}>
    <defs>
      <linearGradient id={pigment} x2=".35" y2="1">
        <stop stopColor={fill} /><stop offset="1" stopColor={fill} stopOpacity=".84" />
      </linearGradient>
      <pattern id={pattern} width="23" height="23" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
        <rect width="23" height="23" fill={fill} />
        {detail === "stripes" ? <path className="lost-feature lost-stripes" d="M0 2H23V9H0Z" fill="#fffdf7" /> : <circle cx="11" cy="11" r="4" fill="#fffdf7" />}
      </pattern>
    </defs>
    <ellipse cx="85" cy="137" rx="63" ry="8" fill="#5c3825" opacity=".15" />
    <g fill={`url(#${pigment})`} stroke="#45333a" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">{object}</g>
  </svg>;
}

const portraits = [
  ["#ba7850", "#462c34", "#a85046"], ["#e6ac7c", "#644332", "#527a8a"], ["#edc197", "#a24735", "#477a58"],
  ["#9b5d49", "#302b3e", "#8261a1"], ["#b8755e", "#423133", "#b2763f"], ["#d7986b", "#61382b", "#468177"],
];

const smiles = [
  "M43 55Q50 69 58 55Z", "M43 56Q56 64 59 53", "M42 54Q49 67 58 55Z",
  "M43 54Q56 58 60 52Q57 66 43 54Z", "M43 57Q52 65 60 54", "M42 54Q51 69 60 54Z",
];

export function TravelerArt({ index, delighted = false }: { index: number; delighted?: boolean }) {
  const [skin, hair, coat] = portraits[index];
  return <svg viewBox="0 0 100 100" aria-hidden="true" data-delighted={delighted}>
    <circle cx="50" cy="51" r="46" fill="#f9dfaa" />
    <path d="M14 81Q20 64 50 65Q80 64 86 81Q73 97 50 97Q27 97 14 81Z" fill={coat} />
    <path d="M44 59H57V70L50 79L44 70Z" fill={skin} />
    {index % 3 === 0 && <circle cx="73" cy="51" r="14" fill={hair} />}
    <path d="M29 45Q27 17 50 16Q74 16 73 45L66 61H34Z" fill={hair} />
    <path d="M32 40Q51 40 58 29Q62 37 69 40V52Q66 69 50 69Q34 69 32 52Z" fill={skin} />
    <path d={delighted ? "M38 48Q41 43 44 48M56 48Q59 43 62 48" : "M41 46V48M59 46V48"} stroke="#452b31" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <path d={delighted ? smiles[index] : "M46 56Q50 61 55 56"} stroke="#452b31" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    {index % 3 === 1 && <path d="M34 42H47V51H34ZM53 42H66V51H53ZM47 45H53" fill="none" stroke="#452b31" strokeWidth="2" />}
    {index % 3 === 2 && <path d="M26 37Q26 15 48 13Q69 12 75 31L80 36Q53 39 26 37Z" fill={coat} stroke="#493640" strokeWidth="2" />}
    <path d="M30 81L36 90M70 81L64 90" stroke="#fff2cd" strokeWidth="2" opacity=".6" />
  </svg>;
}

const utilities = {
  music: "M9 17V5l11-2v12M9 17a3 2 0 1 1-6 0a3 2 0 1 1 6 0M20 15a3 2 0 1 1-6 0a3 2 0 1 1 6 0",
  effects: "M4 9h4l5-4v14l-5-4H4zM16 9q4 3 0 6m2-9q7 6 0 12",
  help: "M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M9.5 9a2.5 2.5 0 1 1 4 2l-1.5 1.5v1m0 3h.01",
  pause: "M8 5v14m8-14v14",
  exit: "M10 4H4v16h6m-1-8h12m-4-4 4 4-4 4",
};

export function CounterIcon({ kind, muted }: { kind: keyof typeof utilities; muted?: boolean }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={utilities[kind]} />
    {muted && <><path d="m3 3 18 18" stroke="#f7edda" strokeWidth="5" /><path d="m3 3 18 18" /></>}
  </svg>;
}
