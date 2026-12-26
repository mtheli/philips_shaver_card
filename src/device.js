/**
 * The drawings of the devices, with the battery level on their display.
 */

import { svg } from 'lit';

const PANEL = {
  shaver: { path: "M740 262q48 0 50 40 0 60-8 114l-10 110q-4 30-32 30t-32-30l-10-110q-8-54-8-114 2-40 50-40z", top: 262 },
  oneblade: { path: "M740 290q34 0 36 32 0 60-6 108l-8 78q-3 24-22 24t-22-24l-8-78q-6-48-6-108 2-32 36-32z", top: 290 },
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

const TEETH = Array.from({ length: 13 }, (_, i) => `M${664 + i * 12.6} 98v-18`).join("");

const ONEBLADE = svg`
  <path d="${TEETH}" stroke="#8d95c4" stroke-width="6" stroke-linecap="round"/>
  <path d="M650 96h180l-10 32q-4 12-18 12H678q-14 0-18-12z" fill="#c4e03a"/>
  <path d="M650 96h26l10 44h-8q-14 0-18-12z" fill="#dcf07a"/>
  <path d="M694 140h92l-10 46h-72z" fill="#343a5e"/>
  <path d="M704 186h72l10 60h-92z" fill="#1a1d33"/>
  <path d="M700 204h80M698 222h84" stroke="#4a5080" stroke-width="4"/>
  <path d="M698 244h84q22 8 24 46 2 60-8 122l-12 104q-6 44-46 44t-46-44l-12-104q-10-62-8-122 2-38 24-46z" fill="#7f8fd6"/>
  <path d="M698 244q-22 8-24 46-2 60 8 122l12 104q3 22 16 34-5-14-7-34l-11-108q-7-64-5-118 1-32 11-46z" fill="#a9b6f0"/>
  <path d="${PANEL.oneblade.path}" fill="#14172b"/>`;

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
  const bottom = oneblade ? 532 : 556;
  const y = bottom - ((bottom - panel.top) * Math.max(0, Math.min(100, battery ?? 0))) / 100;
  return svg`
    ${oneblade ? ONEBLADE : SHAVER}
    <defs><clipPath id="display"><path d="${panel.path}"/></clipPath></defs>
    <g clip-path="url(#display)">
      <rect class="device-level" x="680" y="${y}" width="120" height="${bottom - y}"/>
      <path class="device-surface" d="M680 ${y}h120"/>
    </g>
    ${oneblade ? [button(342, 23), lines(440, 14)] : [button(326, 29), symbols(locked, clean)]}`;
}
