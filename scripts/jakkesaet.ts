// WOBS-figurens jakkesæt tegnet som vektor efter logoet (samme mål: 1640 bred). Kilden i Photoshop-filen er et lille billede og for uskarpt.
// `paint` er farverne, `height` er hvor meget hver del rejser sig fra stoffet. Begge tegnes af de samme former.
const body = "M15 560C18 470 28 400 50 335C62 302 80 284 112 268L388 142C432 112 470 62 522 20L540 30L800 200L1108 120L1135 118C1170 136 1196 160 1226 178L1532 268C1570 282 1586 308 1600 385C1614 450 1625 500 1625 560C1600 660 1500 780 1360 850L280 850C140 780 40 660 15 560Z";
const shirt = "M526 22C514 140 556 270 606 372C664 500 730 640 815 800C900 640 970 500 1040 350C1088 262 1110 190 1110 118L800 205Z";
const collarL = "M527 24C520 140 548 266 640 378L770 216C782 202 800 202 816 214C738 188 618 118 527 24Z", collarR = "M1108 121C1108 236 1066 320 992 378L866 216C852 202 832 202 816 214C842 206 860 198 876 188C950 162 1030 140 1108 121Z";
const shade = "M876 188C922 232 934 296 972 329C1012 331 1040 312 1058 286C1092 240 1107 180 1108 121C1030 140 950 162 876 188Z";
const knot = "M772 238C798 222 840 222 864 238L896 284L868 374C842 365 802 365 776 375L734 284Z", blade = "M774 388C802 379 842 379 870 386L936 720L815 835L700 720Z";
const edgeL = "M517 34L410 124L334 292L420 324L330 391C378 486 520 690 780 852", edgeR = "M1166 146L1238 196L1296 292L1210 324L1300 391C1252 486 1110 690 850 852";
const lapelL = `${edgeL}L815 800C730 640 664 500 606 372C556 270 514 140 526 22Z`, lapelR = `${edgeR}L815 800C900 640 970 500 1040 350C1088 262 1110 190 1110 118Z`;
const foldL = "M524 246C548 372 598 508 716 716", foldR = "M1112 262C1086 380 1032 508 914 716";
const svg = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="3280" height="1760" viewBox="0 0 1640 880">${inner}</svg>`;
const f = (d: string, fill: string, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`, s = (d: string, stroke: string, w: number, extra = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="miter" stroke-miterlimit="6" ${extra}/>`;
const grad = (id: string, stops: [number, string][], x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;

export const paint = svg(`<defs><clipPath id="b"><path d="${body}"/></clipPath><clipPath id="v"><path d="${shirt}"/></clipPath><clipPath id="k"><path d="${knot}"/></clipPath><clipPath id="t"><path d="${blade}"/></clipPath>
${grad("cloth", [[0, "#432549"], [0.45, "#371d3d"], [1, "#29142e"]])}${grad("lapel", [[0, "#4a2950"], [0.5, "#3d2144"], [1, "#2d1732"]])}${grad("edge", [[0, "#c283b5"], [0.45, "#a0649c"], [1, "#673a6c"]])}${grad("linen", [[0, "#fbf5ec"], [0.45, "#e6d8d8"], [1, "#a98ba4"]])}${grad("silk", [[0, "#a53a62"], [0.5, "#83294f"], [1, "#541c3c"]])}</defs>
<g clip-path="url(#b)">${f(body, "url(#cloth)")}
${s("M112 300C146 372 160 440 164 600", "#1d0d21", 9)}${s("M122 298C156 372 171 440 176 600", "#54305a", 4)}${s("M1524 292C1488 372 1474 440 1470 600", "#1d0d21", 9)}${s("M1513 292C1477 372 1463 440 1458 600", "#54305a", 4)}
${f(shirt, "url(#linen)")}<g clip-path="url(#v)">${s(shirt, "#7a5078", 44, 'opacity=".55"')}${f(collarL, "#6d4273", 'transform="translate(2 24)"')}${f(collarR, "#6d4273", 'transform="translate(-2 24)"')}${f(blade, "#6d4273", 'transform="translate(22 6)"')}</g>
${s(blade, "#1d0d21", 20)}${f(blade, "url(#silk)")}<g clip-path="url(#t)">${f("M776 386L798 384C782 480 752 610 730 740L690 740Z", "#dc727f")}${f("M850 380L880 380L950 740L896 740Z", "#4b1a3a")}${f("M804 380L830 380C828 424 824 452 815 482C807 452 804 420 804 380Z", "#2a0f27")}</g>
${s(knot, "#1d0d21", 22)}${f(knot, "url(#silk)")}<g clip-path="url(#k)">${f("M768 230L842 230C838 290 822 330 820 380L784 380L752 280Z", "#b8446c")}${f("M842 230L900 270L880 380L846 380C850 330 866 290 842 230Z", "#5d2146")}${s("M757 270L786 380", "#ee8f92", 7)}</g>
${s(collarL, "#1d0d21", 18)}${s(collarR, "#1d0d21", 18)}${f(collarL, "#f8f1e7")}${f("M530 50L584 112C588 164 580 206 568 246C544 184 530 120 530 50Z", "#dcc8cf")}${s("M566 74C640 136 722 178 800 208", "#dcc8cf", 12)}${f(collarR, "#f8f1e7")}${f(shade, "#5f3260")}${s("M1096 128C1096 190 1078 240 1060 270", "#a85c80", 14)}
${f(lapelL, "url(#lapel)")}${f(lapelR, "url(#lapel)")}${s(shirt, "#1d0d21", 13)}${s(foldL, "#1d0d21", 26, 'transform="translate(16 0)"')}${s(foldR, "#1d0d21", 26, 'transform="translate(-16 0)"')}${s(foldL, "#8a5389", 10)}${s(foldR, "#8a5389", 10)}
${s(edgeL, "#1d0d21", 26, 'transform="translate(-12 14)"')}${s(edgeR, "#1d0d21", 26, 'transform="translate(12 14)"')}${s(edgeL, "url(#edge)", 15)}${s(edgeR, "url(#edge)", 15)}
${s("M100 281L392 146", "#b274a8", 15)}${s("M1240 188L1548 280", "#85518a", 12)}</g>`);

// 0 til 1 skrevet som de gråtoner, reliefMap oversætter til højde.
const up = (h: number) => { const g = Math.round(255 * (0.12 + 0.3 * h)); return `rgb(${g},${g},${g})`; };
export const height = svg(`<g>${f(body, up(0.12))}${s("M118 300C152 372 166 440 170 600", up(0), 10)}${s("M1518 292C1482 372 1468 440 1464 600", up(0), 10)}${f(shirt, up(0))}${f(blade, up(0.45))}${f(knot, up(0.95))}${f(collarL, up(0.7))}${f(collarR, up(0.7))}${f(lapelL, up(0.5))}${f(lapelR, up(0.5))}</g>`);
