import { useId } from "react";
import { LINKEDIN, MAIL, mailTo } from "./kontakt";

const IN = "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z";
/** LinkedIns mærke skåret som sidens eget logo: tyk pink kant og cremefarvede bogstaver, der står ud. */
function Mark() {
  const id = useId(), front = `${id}front`, letters = `${id}letters`; // egne navne, så et skjult mærke i menuen ikke tager farverne fra det i bunden
  return <svg className="linkedin-mark" viewBox="0 0 64 68" aria-hidden="true">
  <defs>
    <linearGradient id={front} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7d3d78" /><stop offset=".55" stopColor="#4d2352" /><stop offset="1" stopColor="#32153a" /></linearGradient>
    <linearGradient id={letters} x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stopColor="#fffaf2" /><stop offset="1" stopColor="#f3d3d3" /></linearGradient>
  </defs>
  {[8, 7, 6, 5, 4, 3, 2, 1].map((k) => <rect key={k} x={4 + k * 0.45} y={3 + k} width="52" height="52" rx="13" fill={k > 6 ? "#7a2350" : "#d1447a"} />)}
  <rect x="4" y="3" width="52" height="52" rx="13" fill={`url(#${front})`} />
  <rect x="5.2" y="4.2" width="49.6" height="49.6" rx="11.8" fill="none" stroke="#f0a9bd" strokeOpacity=".75" strokeWidth="1.4" />
  {[4, 3, 2, 1].map((k) => <path key={k} d={IN} transform={`translate(${10.4 + k * 0.45} ${8.2 + k}) scale(1.63)`} fill={k > 3 ? "#2a0d33" : "#e2487f"} stroke={k > 3 ? "#2a0d33" : "#e2487f"} strokeWidth=".7" />)}
  <path d={IN} transform="translate(10.4 8.2) scale(1.63)" fill={`url(#${letters})`} />
</svg>;
}

/** Mail og LinkedIn samlet. Bruges i bunden af alle sider og i menuen. */
export default function ContactLinks({ locale }: { locale: "da" | "en" }) {
  return <div className="contact-links">
    <a className="footer-mail" href={mailTo(locale)}>{MAIL}</a>
    <a className="linkedin-link" href={LINKEDIN} target="_blank" rel="noreferrer"><Mark /><span>{locale === "da" ? "Find mig på LinkedIn" : "Find me on LinkedIn"}</span></a>
  </div>;
}
