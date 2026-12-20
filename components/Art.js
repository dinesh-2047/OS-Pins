import {
  GitPullRequest,
  Bug,
  Star,
  Heart,
  CodeXml,
  PenTool,
  Rocket,
  Palette,
  FolderGit2,
  Users,
  Zap,
  BookOpen,
  Blocks,
  Bot,
  MessagesSquare,
  Accessibility,
  CircleDot,
  NotebookPen,
  Handshake,
  Wrench,
} from "lucide-react";
import { pins } from "@/lib/pins.mjs";
const icons = {
  GitPullRequest,
  Bug,
  Star,
  Heart,
  CodeXml,
  PenTool,
  Rocket,
  Palette,
  FolderGit2,
  Users,
  Zap,
  BookOpen,
  Blocks,
  Bot,
  MessagesSquare,
  Accessibility,
  CircleDot,
  NotebookPen,
  Handshake,
  Wrench,
};
const shapes = [
  "M55 8Q60 5 65 8L104 30Q109 33 109 39V81Q109 87 104 90L65 112Q60 115 55 112L16 90Q11 87 11 81V39Q11 33 16 30Z",
  "M60 8a52 52 0 1 0 .1 0",
  "M54 10Q60 0 66 10L80 36L108 41Q120 43 112 53L91 74L96 103Q97 115 86 109L60 96L34 109Q23 115 24 103L29 74L8 53Q0 43 12 41L40 36Z",
  "M60 6Q83 19 105 21Q110 21 109 30L106 62Q102 94 60 114Q18 94 14 62L11 30Q10 21 15 21Q37 19 60 6Z",
];
export function Pin({ id, design }) {
  const { icon } = pins[design?.icon ?? id],
    color = design?.color ?? pins[id].color,
    Icon = icons[icon],
    shape = shapes[design?.shape ?? id % 4];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="pin"
      viewBox="-6 -6 132 138"
      aria-hidden="true"
    >
      <g strokeLinejoin="round" stroke="#312344">
        <path
          d={shape}
          transform="translate(0 5)"
          strokeWidth="14"
          stroke="white"
        />
        <path d={shape} strokeWidth="14" stroke="white" />
        <path
          d={shape}
          transform="translate(0 5)"
          fill="#584565"
          strokeWidth="4"
        />
        <path d={shape} fill={color} strokeWidth="4" />
        <path
          d={shape}
          transform="translate(6 6) scale(.9)"
          fill="none"
          stroke="#fff"
          opacity=".65"
          strokeWidth="3"
        />
        <path
          d={shape}
          transform="translate(12 12) scale(.8)"
          fill="none"
          opacity=".5"
          strokeWidth="2"
        />
        {[0, 1].map((i) => (
          <Icon
            key={i}
            x="34"
            y={34 + i * -3}
            size="52"
            strokeWidth={i ? 1.9 : 2.3}
            color="#302040"
            fill={
              ["Star", "Zap", "Heart", "Bug"].includes(icon) ? "#fff6d8" : color
            }
          />
        ))}
        {icon === "GitPullRequest" && (
          <GitPullRequest
            x="34"
            y="31"
            size="52"
            color="#fff"
            strokeWidth={1.6}
          />
        )}
      </g>
      <path
        fill="white"
        d="M27 36l2 6 6 2-6 2-2 6-2-6-6-2 6-2zm67 24 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"
      />
    </svg>
  );
}
export function HeroArt() {
  return (
    <div className="art" aria-hidden="true">
      <svg viewBox="0 0 540 370">
        <ellipse cx="286" cy="331" rx="192" ry="13" fill="#ddcdec" />
        <g
          stroke="#332343"
          strokeWidth="4.6"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path
            d="M53 192Q-8 106 98 144T176 56M367 49Q521 3 475 117T492 294"
            strokeWidth="2.4"
            strokeDasharray="5 8"
            fill="none"
            stroke="#9684b7"
          />
          <path
            fill="#ff9041"
            d="M310 316Q356 229 414 245Q480 253 462 183C552 247 469 365 310 316Z"
          />
          <path
            fill="#fff5d9"
            d="M420 245Q480 253 462 183Q528 230 473 292L466 269L450 278L449 257L426 264Z"
          />
          <path
            fill="#9661ee"
            d="M208 190Q142 205 187 246Q147 337 222 332H377Q426 329 369 235Q394 195 343 188Z"
          />
          <path
            fill="#c5a0ff"
            d="M213 185Q102 209 260 265L321 243Q429 205 340 186Z"
          />
          <path
            fill="#ff9143"
            d="M179 145Q142 111 165 28Q172 12 244 74Q261 65 280 66L268 54Q293 51 312 71Q370 8 382 23Q412 85 378 150L399 145L387 164L411 173Q373 229 285 235Q195 239 150 187L170 176L150 161L177 162Z"
          />
          <path
            fill="#f57732"
            stroke="none"
            d="M167 36Q151 88 181 143L196 116Z"
          />
          <path
            fill="#ffad9c"
            d="M184 119Q165 86 175 48Q196 57 222 87L205 84L209 98L192 96L197 113Z M333 83Q350 58 373 44Q389 87 370 119L357 110L361 96L347 100L350 86Z"
          />
          <path
            fill="#fff6e2"
            stroke="none"
            d="M155 188Q193 154 243 177Q282 147 315 171Q367 145 406 174Q369 226 285 232Q199 237 155 188Z"
          />
          <path
            d="M205 127l14-6M314 118l14 4"
            stroke="#ffedcb"
            strokeWidth="9"
          />
          <g fill="#302039">
            <ellipse cx="224" cy="152" rx="10" ry="14" />
            <ellipse cx="321" cy="146" rx="10" ry="14" />
            <path d="M261 165Q272 160 283 164Q274 179 261 165Z" />
          </g>
          <g fill="white" stroke="none">
            <circle cx="221" cy="147" r="4" />
            <circle cx="318" cy="141" r="4" />
          </g>
          <path d="M253 179Q264 191 273 174Q284 189 295 176" fill="none" />
          <path
            d="M203 173l-4 7m15-7-4 7m126-13-4 7m15-7-4 7"
            stroke="#ff8b85"
            strokeWidth="5"
          />
          <path
            fill="#7742c5"
            d="M332 300Q353 246 384 263Q409 275 403 307Q394 337 337 328Z"
          />
          <path
            fill="#ff9843"
            d="M316 322C301 306 320 283 339 291Q364 297 354 322Z"
          />
          <path
            fill="#b8abe2"
            d="M131 324L93 219Q90 208 102 208H270Q281 208 285 217L320 322Z"
          />
          <path
            fill="#e2d9ff"
            d="M142 322L105 218H275L307 322Z"
            stroke="none"
          />
          <path
            fill="#9885d3"
            d="M132 319H357Q361 333 345 334H147Q132 333 132 319Z"
          />
          <path
            fill="#8255dc"
            d="M184 254l-15 11 22 12m37-23 20 11-15 12m-25-30-5 36"
            strokeWidth="6"
            stroke="#6843a7"
          />
          <path
            fill="#ffce48"
            d="M136 225l5 8 10 1-6 7 3 10-10-5-8 5 1-10-7-7 10-1Z"
            strokeWidth="2.5"
          />
          {[
            [122, 67],
            [421, 126],
            [65, 288],
            [510, 156],
            [301, 26],
            [40, 174],
          ].map(([x, y], i) => (
            <path
              key={x}
              transform={`translate(${x} ${y}) scale(${i % 2 ? 0.52 : 0.86})`}
              d="M0 -17Q2 -2 14 0Q2 2 0 17Q-2 2 -14 0Q-2 -2 0 -17Z"
              strokeWidth="3"
              fill="#ffca39"
            />
          ))}
        </g>
      </svg>
      {[0, 2, 3, 6].map((id) => (
        <div className={"float f" + id} key={id}>
          <Pin id={id} />
        </div>
      ))}
    </div>
  );
}
