/**
 * The drawings of the devices, with the battery level on their display.
 */

import { svg } from 'lit';

const PANEL = {
  shaver: { path: "M740 262q48 0 50 40 0 60-8 114l-10 110q-4 30-32 30t-32-30l-10-110q-8-54-8-114 2-40 50-40z", top: 262 },
  oneblade: { path: "M724 330h32q18 0 18 18l-3 172q-1 24-22 24h-18q-21 0-22-24l-3-172q0-18 18-18z", top: 330 },
};

const SHAVER = svg`
  <path d="M690 192h100l8 46H682z" fill="#1a1d33"/><path d="M688 204h104M686 217h108" stroke="#4a5080" stroke-width="4"/>
  <path d="M640 116q2 40 34 66 20 18 66 18t66-18q32-26 34-66l-50-30H690z" fill="#343a5e"/>
  <path d="M664 166q30 24 76 24t76-24" fill="none" stroke="#5b638f" stroke-width="4"/>
  <g transform="rotate(-24 684 104)"><path d="M634 98v16a50 27 0 0 0 100 0V98z" fill="#1a1d33"/><ellipse cx="684" cy="98" rx="50" ry="27" fill="#dfe3f7"/><ellipse cx="684" cy="98" rx="38" ry="19" fill="none" stroke="#4a5080" stroke-width="7" stroke-dasharray="3 4"/><ellipse cx="684" cy="98" rx="21" ry="10" fill="#8d95c4"/></g>
  <g transform="rotate(24 796 104)"><path d="M746 98v16a50 27 0 0 0 100 0V98z" fill="#1a1d33"/><ellipse cx="796" cy="98" rx="50" ry="27" fill="#dfe3f7"/><ellipse cx="796" cy="98" rx="38" ry="19" fill="none" stroke="#4a5080" stroke-width="7" stroke-dasharray="3 4"/><ellipse cx="796" cy="98" rx="21" ry="10" fill="#8d95c4"/></g>
  <path d="M688 128v16a52 34 0 0 0 104 0v-16z" fill="#1a1d33"/><ellipse cx="740" cy="128" rx="52" ry="34" fill="#f3f5ff"/><ellipse cx="740" cy="128" rx="40" ry="25" fill="none" stroke="#4a5080" stroke-width="8" stroke-dasharray="3 4"/><ellipse cx="740" cy="128" rx="23" ry="14" fill="#8d95c4"/>
  <path d="M686 230h108q28 10 30 52 2 60-10 130l-14 120q-6 44-60 44t-60-44l-14-120q-12-70-10-130 2-42 30-52z" fill="#7f8fd6"/>
  <path d="M686 230q-28 10-30 52-2 60 10 130l14 120q3 22 20 34-6-14-8-34l-14-124q-8-70-6-126 1-36 14-52z" fill="#a9b6f0"/>
  <path d="M740 262q48 0 50 40 0 60-8 114l-10 110q-4 30-32 30t-32-30l-10-110q-8-54-8-114 2-40 50-40z" fill="#14172b"/>`;

// Teeth on both sides of the blade, and the scale on its joint.
const TEETH = Array.from({ length: 21 }, (_, i) => `M${660 + i * 8} 70v36`).join("");
const MESH = Array.from({ length: 18 }, (_, i) => `M${664 + i * 8} 98l16-20M${664 + i * 8} 78l16 20`).join("");
const SCALE = Array.from({ length: 9 }, (_, i) => {
  const a = ((22 + i * 17) * Math.PI) / 180;
  const at = (r) => `${(740 + r * 1.25 * Math.cos(a)).toFixed(1)} ${(112 + r * Math.sin(a)).toFixed(1)}`;
  return `M${at(28)}L${at(34)}`;
}).join("");

const ONEBLADE = svg`
  <path d="M686 110h108q2 26-22 42l-8 14h-48l-8-14q-24-16-22-42z" fill="#2b2e35"/>
  <path d="${SCALE}" stroke="#c4e03a" stroke-width="2.5" stroke-linecap="round"/>
  <path d="${TEETH}" stroke="#c4e03a" stroke-width="4" stroke-linecap="round"/>
  <rect x="652" y="76" width="176" height="24" rx="3" fill="#dfe3e8"/>
  <path d="${MESH}" stroke="#8b929b" stroke-width="1.5"/>
  <rect x="648" y="70" width="9" height="36" rx="3" fill="#c4e03a"/>
  <rect x="823" y="70" width="9" height="36" rx="3" fill="#c4e03a"/>
  <path d="M704 160h72q12 6 13 24l3 110-4 236q-2 32-30 32h-36q-28 0-30-32l-4-236 3-110q1-18 13-24z" fill="#4a4e57"/>
  <path d="M704 160q-12 6-13 24l-3 110 4 236q1 20 13 28-5-10-5-30l-3-230z" fill="#6a6f7a"/>
  <path d="M704 160h72q12 6 13 24l3 84q-8 14-10 32-3 16-20 16h-44q-17 0-20-16-2-18-10-32l3-84q1-18 13-24z" fill="#c4e03a"/>
  <path d="M704 160q-12 6-13 24l-3 84q8 14 10 32 1 8 6 12-1-60-3-98 0-34 9-54z" fill="#dcf07a"/>
  <path d="M716 160h48v32q0 10-10 10h-28q-10 0-10-10z" fill="#2b2e35"/>
  <path d="M740 170l9 11h-18zM731 185h18v3h-18z" fill="#c4e03a"/>
  <path d="M714 276h52M715 286h50M717 296h46" stroke="#a5c022" stroke-width="3" stroke-linecap="round"/>
  <path d="${PANEL.oneblade.path}" fill="#1d1f25"/>`;

const POWER = svg`
  <rect x="720" y="342" width="40" height="52" rx="13" fill="#4a4e57" stroke="#1d1f25" stroke-width="3"/>
  <path d="M733 361a11 11 0 1 0 14 0M740 355v12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;

// The power button, and what the shaver's own display can show.
function button(cy, r) {
  return svg`
    <circle cx="740" cy="${cy}" r="${r}" fill="#cfd5f2"/>
    <circle cx="740" cy="${cy}" r="${r * 0.72}" fill="#262b52"/>
    <circle cx="740" cy="${cy}" r="${r * 0.2}" fill="#aab4ff"/>`;
}

const lines = (y, gap) => svg`
  <path d="M728 ${y}h24M728 ${y + gap}h24M728 ${y + 2 * gap}h24" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;

function symbols(locked, clean) {
  return svg`
    <g class="symbol ${locked ? 'lit' : ''}">
      <path d="M733 402v-6a7 7 0 0 1 14 0v6" fill="none" stroke="#fff" stroke-width="4"/>
      <rect x="729" y="402" width="22" height="16" rx="4" fill="#fff"/>
    </g>
    ${lines(436, 13)}
    <path class="symbol ${clean ? 'lit' : ''}" d="M740 494q9 11 9 17a9 9 0 0 1-18 0q0-6 9-17z" fill="#fff"/>`;
}

/** The content of the drawing; its view box is DEVICE_VIEW. */
export const DEVICE_VIEW = "626 58 228 512";

export function deviceDrawing({ oneblade, battery, locked, clean }) {
  const panel = oneblade ? PANEL.oneblade : PANEL.shaver;
  const bottom = oneblade ? 544 : 556;
  const y = bottom - ((bottom - panel.top) * Math.max(0, Math.min(100, battery ?? 0))) / 100;
  return svg`
    ${oneblade ? ONEBLADE : SHAVER}
    <defs><clipPath id="display"><path d="${panel.path}"/></clipPath></defs>
    <g clip-path="url(#display)">
      <rect class="device-level" x="680" y="${y}" width="120" height="${bottom - y}"/>
      <path class="device-surface" d="M680 ${y}h120"/>
    </g>
    ${oneblade ? POWER : [button(326, 29), symbols(locked, clean)]}`;
}
