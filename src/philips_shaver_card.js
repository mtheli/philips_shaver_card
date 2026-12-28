/**
 * Philips Shaver Card for Home Assistant
 * https://github.com/mtheli/philips_shaver_card
 */

import { LitElement, html, css, unsafeCSS, svg } from 'lit';
import styles from 'bundle-text:./philips_shaver_card.css';
import { t } from './translations.js';
import { DEVICE_VIEW, deviceDrawing } from './device.js';
import { configEntryIds } from "./devices.js";

export { CARD_VERSION } from "./version.js";

// ---------- Entity discovery map: translation_key → local alias ----------
const TRANSLATION_KEY_MAP = {
  battery: "battery",
  activity: "activity",
  shaving_time: "shaving_time",
  last_shave: "last_shave",
  head_remaining: "head_remaining",
  pressure: "pressure",
  pressure_state: "pressure_state",
  days_last_used: "days_last_used",
  handle_load_type: "handle_load_type",
  motion_type: "motion_type",
  cleaning_progress: "cleaning_progress",
  cleaning_cycles_remaining: "cleaning_cycles_remaining",
  cartridge_reset: "cartridge_reset",
  charging_status: "charging_status",
  remaining_shaves: "remaining_shaves",
  esp_bridge_alive: "esp_bridge_alive",
  shaver_ble_connected: "shaver_ble_connected",
  shaving_mode: "shaving_mode",
  speed: "speed",
  speed_verdict: "speed_verdict",
  notification_motor_blocked: "notification_motor_blocked",
  notification_clean_reminder: "notification_clean_reminder",
  notification_head_replacement: "notification_head_replacement",
  notification_battery_overheated: "notification_battery_overheated",
  notification_unplug_required: "notification_unplug_required",
};

const NOTIFICATIONS = [
  { key: "notification_motor_blocked", icon: "alert", tone: "bad" },
  { key: "notification_battery_overheated", icon: "alert", tone: "bad" },
  { key: "notification_clean_reminder", icon: "droplet", tone: "warn" },
  { key: "notification_head_replacement", icon: "razor", tone: "warn" },
  { key: "notification_unplug_required", icon: "alert", tone: "warn" },
];

// ---------- Editor labels: config field → translation key ----------
const CONFIG_LABEL_KEYS = {
  title: "config_title",
  show_model: "config_show_model",
  compact: "config_compact",
};

// ---------- Gauge ----------
// Limits of the shaver's modes when the integration does not report them.
const PRESSURE_LIMITS = { base: 500, low: 1500, high: 4000 };
const SPEED_LIMIT = 150;
// How far the scale goes beyond the upper limit. Readings above it stay at the end.
const PRESSURE_SCALE = 1.5;
const SPEED_SCALE = 1.4;

// Attachments without pressure or motion coaching: only the time is shown.
const OTHER_ATTACHMENTS = new Set([
  "trimmer", "styler", "brush", "precision_trimmer", "beardstyler",
  "precision_trimmer_or_beardstyler", "no_load",
]);

// The course of the last shave: state → color and, where listed, its share.
const COURSE = {
  optimal: { tone: "good", label: "pressure_optimal", speedLabel: "course_speed_optimal" },
  too_high: { tone: "bad", label: "pressure_too_high" },
  too_fast: { tone: "warn", label: "speed_too_fast" },
  too_low: { tone: "active", label: "pressure_too_low" },
};

// Cleanings left in the cartridge from which the card points it out.
const CARTRIDGE_LOW = 3;

function pointOn(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx, cy, r, from, to) {
  const p1 = pointOn(cx, cy, r, from);
  const p2 = pointOn(cx, cy, r, to);
  return `M ${p1.x} ${p1.y} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${p2.x} ${p2.y}`;
}

// ---------- Formatting helpers ----------
export function formatTime(seconds) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// Above `ok` all is well, above `low` it is time to think of it.
function level(value, ok, low) {
  if (value > ok) return "ok";
  return value > low ? "warn" : "bad";
}

// ---------- SVG Icon paths ----------
const ICONS = {
  battery: 'M15.67 4H14V2h-4v2H8.33A1.33 1.33 0 0 0 7 5.33v15.34C7 21.4 7.6 22 8.33 22h7.34c.74 0 1.33-.6 1.33-1.33V5.33C17 4.6 16.4 4 15.67 4z',
  battery_charging: 'M15.67 4H14V2h-4v2H8.33A1.33 1.33 0 0 0 7 5.33v15.34C7 21.4 7.6 22 8.33 22h7.34c.74 0 1.33-.6 1.33-1.33V5.33C17 4.6 16.4 4 15.67 4zM11 20v-5.5H9L13 7v5.5h2z',
  razor: 'M20 8C19.45 8 19 7.55 19 7C19 6.45 19.45 6 20 6V5H4V6C4.55 6 5 6.45 5 7C5 7.55 4.55 8 4 8H2V15H4C4.55 15 5 15.45 5 16C5 16.55 4.55 17 4 17V18H20V17C19.45 17 19 16.55 19 16C19 15.45 19.45 15 20 15H22V8H20M20 12H19V13H17V12H13.41C13.2 12.58 12.65 13 12 13S10.8 12.58 10.59 12H7V13H5V12H4V11H5V10H7V11H10.59C10.8 10.42 11.35 10 12 10S13.2 10.42 13.41 11H17V10H19V11H20V12Z',
  droplet: 'M12 2S6 9.3 6 13.5a6 6 0 0 0 12 0C18 9.3 12 2 12 2z',
  tune: 'M3 17v2h6v-2zM3 5v2h10V5zm10 16v-2h8v-2h-8v-2h-2v6zM7 9v2H3v2h4v2h2V9zm14 4v-2H11v2zm-6-4h2V7h4V5h-4V3h-2z',
  lock: 'M18 8h-1V6a5 5 0 0 0-10 0v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zm-6 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4zM9 8V6a3 3 0 0 1 6 0v2H9z',
  alert: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
  close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  check: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-2 14.5-4.5-4.5 1.41-1.41L10 13.67l7.09-7.09L18.5 8z',
  circle_motion: 'M12 4V1L8 5l4 4V6a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z',
  stroke_motion: 'M7 8 3 12l4 4v-3h10v3l4-4-4-4v3H7z',
  hand: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM8 11h8v2H8z',
  bluetooth: 'M14.88,16.29L13,18.17V14.41M13,5.83L14.88,7.71L13,9.58M17.71,7.71L12,2H11V9.58L6.41,5L5,6.41L10.59,12L5,17.58L6.41,19L11,14.41V22H12L17.71,16.29L13.41,12L17.71,7.71Z',
  bluetooth_off: 'M13,5.83L14.88,7.71L13.28,9.31L14.69,10.72L17.71,7.7L12,2H11V7.03L13,9.03M5.41,4L4,5.41L10.59,12L5,17.59L6.41,19L11,14.41V22H12L16.29,17.71L18.59,20L20,18.59M13,18.17V14.41L14.88,16.29',
  bridge: 'M15,20A1,1 0 0,0 14,19H13V17H17A2,2 0 0,0 19,15V5A2,2 0 0,0 17,3H7A2,2 0 0,0 5,5V15A2,2 0 0,0 7,17H11V19H10A1,1 0 0,0 9,20H2V22H9A1,1 0 0,0 10,23H14A1,1 0 0,0 15,22H22V20H15M7,15V5H17V15H7Z',
  bridge_off: 'M1.04,5.27L5,9.23V15A2,2 0 0,0 7,17H11V19H10A1,1 0 0,0 9,20H2V22H9A1,1 0 0,0 10,23H14A1,1 0 0,0 15,22H17.77L19.77,24L21.04,22.72L2.32,4L1.04,5.27M7,11.23L10.77,15H7V11.23M15,20A1,1 0 0,0 14,19H13V17.23L15.77,20H15M22,20V21.14L20.86,20H22M7,6.14L5.14,4.28C5.43,3.53 6.16,3 7,3H17A2,2 0 0,1 19,5V15C19,15.85 18.47,16.57 17.72,16.86L15.86,15H17V5H7V6.14Z',
  bolt: 'M13 2 3 14h9l-1 8 10-12h-9z',
  shaver: 'M7.5 1h9A4.5 4.5 0 0 1 21 5.5a5.5 5.5 0 0 1-5.5 5.5h-7A5.5 5.5 0 0 1 3 5.5 4.5 4.5 0 0 1 7.5 1zM7.8 3.4a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zM16.2 3.4a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zM12 5.6a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zM8.5 12.5h7l-.6 8a2.5 2.5 0 0 1-2.5 2.5h-.8a2.5 2.5 0 0 1-2.5-2.5z',
  oneblade: 'M6 2h12v2h-1.5l-1 3.5h-7L7.5 4H6zM9.3 8.5h5.4l1 5.5-1 7a2 2 0 0 1-2 1.7h-1.4a2 2 0 0 1-2-1.7l-1-7z',
};

// ==========================================================
// CARD CLASS
// ==========================================================
export class PhilipsShaverCard extends LitElement {

  // ---------- Translation helper ----------
  _t(key) { return t(this._hass, key); }

  set hass(hass) {
    this._hass = hass;

    if ((!this._entities || !this._entities.battery) && this.config?.device_id) {
      this._entities = this._findEntities(hass, this.config.device_id);
    }

    // Clear dismissed notifications once the real state catches up
    if (this._dismissed?.size) {
      for (const key of [...this._dismissed]) {
        if (this._stateVal(key) !== "on") this._dismissed.delete(key);
      }
    }

    // Timer management
    const activity = this._stateVal("activity", "off");
    if (activity === "shaving") {
      this._startTimer();
      // Between two reports the card counts on by itself.
      const reported = this._numState("shaving_time", 0);
      if (reported !== this._reported) this._elapsed = reported;
      this._reported = reported;
    } else {
      this._stopTimer();
    }

    this.requestUpdate();
  }

  get hass() {
    return this._hass;
  }

  connectedCallback() {
    super.connectedCallback();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._stopTimer();
  }

  setConfig(config) {
    if (!config.device_id) {
      throw new Error(t(this._hass, "config_select_device"));
    }
    this.config = config;
    this._entities = null;
    if (this._hass) {
      this._entities = this._findEntities(this._hass, config.device_id);
    }
  }

  getCardSize() {
    if (!this._hass || !this._entities) return 4;
    const mode = this._view().mode;
    if (["shaving", "charging", "cleaning"].includes(mode)) return 7;
    return mode === "connecting" || this.config.compact ? 4 : 9;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  // ---------- Entity discovery ----------
  _findEntities(hass, deviceId) {
    const allEntities = hass.entities || {};
    const devices = hass.devices || {};
    const found = {};

    const deviceIds = new Set([deviceId]);
    const mainDevice = devices[deviceId];
    if (mainDevice) {
      const configEntries = configEntryIds(mainDevice);
      for (const [id, dev] of Object.entries(devices)) {
        if (id === deviceId) continue;
        const devEntries = configEntryIds(dev);
        if (configEntries.some((ce) => devEntries.includes(ce))) {
          deviceIds.add(id);
        }
      }
    }

    for (const entityId in allEntities) {
      const entity = allEntities[entityId];
      if (!deviceIds.has(entity.device_id)) continue;

      const tKey = entity.translation_key;
      if (tKey && TRANSLATION_KEY_MAP[tKey]) {
        // The mode is read from the select: its attributes carry the limits.
        if (tKey === "shaving_mode" && !entityId.startsWith("select.")) continue;
        found[TRANSLATION_KEY_MAP[tKey]] = entity.entity_id;
      }

      const state = hass.states[entity.entity_id];
      if (!found.battery && state?.attributes?.device_class === "battery") {
        found.battery = entity.entity_id;
      }
    }

    return found;
  }

  // ---------- State helpers ----------
  _entity(key) {
    const id = this._entities?.[key];
    return id ? this._hass.states[id] : null;
  }

  _stateVal(key, fallback) {
    const e = this._entity(key);
    if (!e || e.state === "unavailable" || e.state === "unknown") return fallback !== undefined ? fallback : null;
    return e.state;
  }

  _numState(key, fallback = 0) {
    const v = this._stateVal(key);
    if (v === null) return fallback;
    const n = parseFloat(v);
    return isNaN(n) ? fallback : n;
  }

  // ---------- Timer ----------
  _startTimer() {
    if (this._timer) return;
    this._elapsed = this._reported = this._numState("shaving_time", 0);
    this._timer = setInterval(() => {
      this._elapsed++;
      this.requestUpdate();
    }, 1000);
  }

  _stopTimer() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
      this._elapsed = null;
    }
  }

  // ---------- More-info event ----------
  _fireMoreInfo(entityId) {
    if (!entityId) return;
    this.dispatchEvent(new CustomEvent('hass-more-info', {
      bubbles: true,
      composed: true,
      detail: { entityId },
    }));
  }

  _navigateToDevice() {
    const deviceId = this.config?.device_id;
    if (!deviceId) return;
    const path = `/config/devices/device/${deviceId}`;
    history.pushState(null, "", path);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  }

  // ---------- Helpers ----------
  get _isOneBlade() {
    return !!this._entities?.speed;
  }

  _path(name) {
    return html`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${ICONS[name]}"/></svg>`;
  }

  // An icon filled up to the given percentage; top and bottom are the drawing's edges.
  _levelIcon(name, pct, top, bottom) {
    const y = bottom - ((bottom - top) * Math.max(0, Math.min(100, pct))) / 100;
    return html`
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <defs>${svg`<clipPath id="level-${name}"><rect x="0" y="${y}" width="24" height="24"/></clipPath>`}</defs>
        <path class="level-rest" fill-rule="evenodd" d="${ICONS[name]}"/>
        <path fill-rule="evenodd" d="${ICONS[name]}" clip-path="url(#level-${name})"/>
      </svg>`;
  }

  _number(value, digits = 0) {
    const lang = this._hass?.locale?.language || this._hass?.language || "en";
    return new Intl.NumberFormat(lang, { maximumFractionDigits: digits }).format(value);
  }

  _percent(value) {
    return value === null ? "\u2013" : `${Math.round(value)} %`;
  }

  // The number of cleanings left. Never rounded up: 1.8 is not 2 cleanings.
  _cleanings(value) {
    return value < 10 ? this._number(Math.floor(value * 10) / 10, 1) : this._number(Math.round(value));
  }

  // Attributes of an entity, also while its state is unknown.
  _attr(key, name, fallback) {
    const value = Number(this._entity(key)?.attributes?.[name]);
    return Number.isFinite(value) && value > 0 ? value : fallback;
  }

  // ---------- State ----------
  // What the card shows, worked out once per render.
  _view() {
    const activity = this._stateVal("activity", "off");
    const battery = this._numState("battery", null);
    if (activity === "initializing") {
      // The shaver reconnects many times a day: keep the last values in place.
      return { mode: battery === null ? "connecting" : "idle", state: "state_connecting" };
    }
    if (activity === "charging") {
      const full = this._stateVal("charging_status") === "full_charge";
      return { mode: "charging", state: full ? "state_full" : "state_charging", tone: "good", full };
    }
    if (activity === "cleaning") return { mode: "cleaning", state: "state_cleaning", tone: "active" };
    if (activity === "locked") return { mode: "locked", state: "state_locked" };
    if (activity === "shaving") {
      const load = this._stateVal("handle_load_type");
      const attachment = OTHER_ATTACHMENTS.has(load) ? load : null;
      // An attachment the shaver cannot name comes without pressure readings.
      const unnamed = load === "undefined" && !this._numState("pressure", 0);
      let coach = null;
      if (this._isOneBlade) coach = "speed";
      else if (this._entities?.pressure_state && !attachment && !unnamed) coach = "pressure";
      const verdict = coach && this._stateVal(coach === "speed" ? "speed_verdict" : "pressure_state");
      const view = { mode: "shaving", state: "state_shaving", tone: "active", attachment, coach, verdict };
      if (verdict === "too_high") Object.assign(view, { state: "pressure_too_high", tone: "bad" });
      if (verdict === "too_fast") Object.assign(view, { state: "speed_too_fast", tone: "warn" });
      return view;
    }
    return { mode: "idle", state: "state_standby" };
  }

  // ---------- Main render ----------
  render() {
    const hass = this._hass;
    const config = this.config;

    if (!hass || !config || !this._entities) {
      if (hass && config?.device_id) {
        this._entities = this._findEntities(hass, config.device_id);
      }
      if (!this._entities) {
        return html`<ha-card><div class="unavailable">${this._t("config_no_device")}</div></ha-card>`;
      }
    }

    const view = this._view();
    return html`
      <ha-card>
        ${this._renderHeader(view)}
        ${view.mode === "connecting" ? this._renderConnecting() : html`
          ${this._renderChips(view)}
          ${this._renderHints(view)}
          ${this._showsDevice(view) ? html`${this._renderDevice(view)}${this._renderLastShave()}` : ''}
          ${view.mode === "shaving" ? this._renderShaving(view) : ''}
          ${view.mode === "charging" ? this._renderCharging(view) : ''}
          ${view.mode === "cleaning" ? this._renderCleaning() : ''}
        `}
      </ha-card>
    `;
  }

  // ---------- Header ----------
  _renderHeader(view) {
    const device = this._hass.devices?.[this.config.device_id];
    const model = device?.model || "";
    // Default the header to the device's name (HA user-rename wins, then the
    // integration-provided friendly_name) so the card matches what the device
    // is actually called; fall back to the generic title only when unnamed.
    const name =
      this.config.title ||
      device?.name_by_user ||
      device?.name ||
      this._t("default_title");
    // "OneBlade QP4530" already says "Philips QP4530".
    const showModel = this.config.show_model !== false && model &&
      !name.toLowerCase().includes(model.split(" ").pop().toLowerCase());

    const openActivity = () => this._fireMoreInfo(this._entities?.activity);
    return html`
      <div class="card-header">
        <div class="header-main">
          <span class="header-icon ${view.tone || ''}">
            ${this._path(this._isOneBlade ? "oneblade" : "shaver")}
            ${this._renderBadge("shaver_ble_connected", "bluetooth", "link")}
            ${this._renderBadge("esp_bridge_alive", "bridge", "bridge")}
          </span>
          <button type="button" class="header-text" @click="${openActivity}">
            <span class="header-name">${name}${showModel ? html` <span class="header-model">${model}</span>` : ''}</span>
            <span class="header-state">${this._t(view.state)}</span>
          </button>
        </div>
        <button type="button" class="icon-btn" aria-label="${this._t("open_device")}"
                @click="${() => this._navigateToDevice()}">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/>
          </svg>
        </button>
      </div>
    `;
  }

  // The link to the shaver at the top of the icon, the ESP32 bridge below it.
  // Off has a crossed-out shape, so the state does not rest on the color alone.
  _renderBadge(key, icon, label) {
    const entity = this._entity(key);
    if (!entity) return '';
    const on = entity.state === "on";
    const text = this._t(`${label}_${on ? "connected" : "disconnected"}`);
    return html`
      <button type="button" class="badge ${label} ${on ? '' : 'off'}" title="${text}" aria-label="${text}"
              @click="${() => this._fireMoreInfo(this._entities[key])}">
        ${this._path(on ? icon : `${icon}_off`)}
      </button>`;
  }

  // ---------- Chips ----------
  _renderChips(view) {
    const battery = this._numState("battery", null);
    const head = this._numState("head_remaining", null);
    const cleanings = this._entities?.cleaning_cycles_remaining
      ? this._numState("cleaning_cycles_remaining", null) : undefined;
    const mode = this._stateVal("shaving_mode");
    const batteryLevel = battery === null ? "off" : level(battery, 50, 20);
    const headLevel = head === null ? "off" : level(head, 30, 15);

    const chips = [
      {
        key: "battery", label: "chip_battery", value: this._percent(battery),
        tone: view.mode === "charging" || batteryLevel === "ok" ? "good" : batteryLevel,
        alert: batteryLevel === "bad" && view.mode !== "charging",
        icon: view.mode === "charging" ? this._path("battery_charging") : this._levelIcon("battery", battery ?? 0, 2, 22),
      },
      {
        key: "head_remaining", label: this._isOneBlade ? "chip_blade" : "chip_head", value: this._percent(head),
        tone: headLevel === "ok" ? "active" : headLevel, alert: headLevel === "bad",
        icon: this._levelIcon("razor", head ?? 0, 5, 18),
      },
    ];
    // While shaving the mode matters, not the cartridge.
    if (view.mode === "shaving" && mode) {
      chips.push({
        key: "shaving_mode", label: "chip_mode", value: this._t(`mode_${mode}`),
        tone: "active", icon: this._path("tune"),
      });
    } else if (cleanings !== undefined) {
      const cleaningLevel = cleanings === null ? "off" : level(cleanings, 15, 5);
      chips.push({
        key: "cleaning_cycles_remaining", label: "chip_clean",
        value: cleanings === null ? "\u2013" : this._cleanings(cleanings),
        tone: cleaningLevel === "ok" ? "active" : cleaningLevel, alert: cleaningLevel === "bad",
        icon: this._path("droplet"),
      });
    }

    return html`
      <div class="chips-row">
        ${chips.map((c) => html`
          <button type="button" class="chip ${c.alert ? 'alert' : ''}"
                  @click="${() => this._fireMoreInfo(this._entities?.[c.key])}">
            <span class="chip-icon ${c.tone}">${c.icon}</span>
            <span class="chip-text">
              <span class="chip-label">${this._t(c.label)}</span>
              <span class="chip-value">${c.value}</span>
            </span>
          </button>
        `)}
      </div>
    `;
  }

  // ---------- Hints: what the shaver reports, or that it is ready ----------
  _renderHints(view) {
    const active = NOTIFICATIONS.filter(n =>
      this._stateVal(n.key) === "on" && !this._dismissed?.has(n.key)
    );
    const rows = active.map((n) => ({
      icon: n.icon, tone: n.tone, title: this._t("notif_" + n.key), entity: n.key,
      actions: [{ icon: "close", label: "dismiss", run: () => this._clearNotification(n.key) }],
    }));

    if (view.mode === "locked") {
      rows.unshift({ icon: "lock", title: this._t("locked_title"), sub: this._t("locked_sub"), entity: "activity" });
    }
    if (view.mode === "idle") {
      const cleanings = this._numState("cleaning_cycles_remaining", null);
      if (cleanings !== null && cleanings < CARTRIDGE_LOW) {
        rows.push(this._cartridgeRow(cleanings));
      }
      if (this.config.compact) {
        const ready = this._readyRow();
        if (!rows.length) rows.push(ready);
        else if (!rows[0].sub && rows[0].tone !== "bad") rows[0].sub = ready.title;
      }
    }
    if (!rows.length) return '';
    return html`<div class="hints">${rows.map((row) => this._renderHint(row))}</div>`;
  }

  // The old count cannot be brought back, so the row asks before the reset.
  _cartridgeRow(cleanings) {
    const row = { icon: "droplet", tone: "warn", entity: "cleaning_cycles_remaining" };
    const button = this._entity("cartridge_reset");
    const canReset = button && button.state !== "unavailable";
    if (canReset && this._confirmCartridge) {
      return {
        ...row, title: this._t("cartridge_confirm"), sub: this._t("cartridge_confirm_sub"),
        actions: [
          { icon: "check", label: "cartridge_reset", run: () => this._resetCartridge() },
          { icon: "close", label: "cancel", run: () => this._askCartridge(false) },
        ],
      };
    }
    return {
      ...row, title: this._t(cleanings < 1 ? "cartridge_empty" : "cartridge_low"),
      sub: this._t("cartridge_left").replace("{n}", this._cleanings(cleanings)),
      actions: canReset ? [{ icon: "circle_motion", label: "cartridge_reset", run: () => this._askCartridge(true) }] : [],
    };
  }

  // An unanswered question goes away by itself, for cards on a wall display.
  _askCartridge(ask) {
    clearTimeout(this._confirmTimer);
    if (ask) this._confirmTimer = setTimeout(() => this._askCartridge(false), 15000);
    this._confirmCartridge = ask;
    this.requestUpdate();
  }

  _resetCartridge() {
    this._askCartridge(false);
    this._hass.callService("button", "press", { entity_id: this._entities.cartridge_reset });
  }

  _readyRow() {
    const battery = this._numState("battery", null);
    const shaves = this._numState("remaining_shaves", null);
    const low = battery !== null && battery <= 20;
    let title = this._t("ready_plain");
    if (shaves !== null) {
      if (shaves < 1) title = this._t("ready_empty");
      else if (shaves < 2) title = this._t("ready_shaves_one");
      else title = this._t("ready_shaves").replace("{n}", this._number(shaves));
    } else if (low) {
      title = this._t("ready_empty");
    }
    const warn = low || (shaves !== null && shaves < 1);
    return {
      title, sub: this._lastShave(), entity: this._entities?.remaining_shaves ? "remaining_shaves" : "battery",
      icon: warn ? "battery" : "check",
      tone: warn ? "warn" : battery === null ? undefined : "good",
    };
  }

  // When the last shave was, how long it took and, if recorded, its course.
  // Without a record the shaver's own counters have to do; they lag behind.
  _lastShaveData() {
    const ended = new Date(this._stateVal("last_shave") ?? NaN);
    if (isNaN(ended)) {
      return {
        days: this._numState("days_last_used", null), seconds: this._numState("shaving_time", 0), segments: [],
      };
    }
    const midnight = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const { duration, segments } = this._entity("last_shave").attributes;
    return {
      // Rounded: a day with a clock change is not 24 hours long.
      days: Math.max(0, Math.round((midnight(new Date()) - midnight(ended)) / 86400000)),
      seconds: duration || 0,
      segments: Array.isArray(segments) ? segments : [],
    };
  }

  _when(days, prefix) {
    if (days === null) return null;
    if (days === 0) return this._t(`${prefix}_today`);
    if (days === 1) return this._t(`${prefix}_yesterday`);
    return this._t(`${prefix}_days`).replace("{n}", this._number(days));
  }

  // "Last used 3 days ago · 4:12", with whatever of it is known.
  _lastShave() {
    const { days, seconds } = this._lastShaveData();
    const when = this._when(days, "last");
    if (!when && !seconds) return null;
    return [when || this._t("last_shave"), seconds ? formatTime(seconds) : null].filter(Boolean).join(" · ");
  }

  _renderHint({ icon, tone, title, sub, entity, actions = [] }) {
    return html`
      <div class="hint ${tone || ''}">
        <button type="button" class="hint-main" @click="${() => this._fireMoreInfo(this._entities?.[entity])}">
          <span class="hint-icon">${this._path(icon)}</span>
          <span class="hint-text">
            <span class="hint-title">${title}</span>
            ${sub ? html`<span class="hint-sub">${sub}</span>` : ''}
          </span>
        </button>
        ${actions.map((action) => html`
          <button type="button" class="icon-btn" title="${this._t(action.label)}" aria-label="${this._t(action.label)}" @click="${action.run}">
            ${this._path(action.icon)}
          </button>`)}
      </div>
    `;
  }

  // ---------- Not in use: the device and the last shave ----------
  _showsDevice(view) {
    return !this.config.compact && (view.mode === "idle" || view.mode === "locked");
  }

  _renderDevice(view) {
    const battery = this._numState("battery", null);
    const shaves = this._numState("remaining_shaves", null);
    let text = { label: "device_battery", value: this._percent(battery) };
    if (shaves !== null) {
      const few = shaves < 2;
      text = {
        label: "device_lasts", value: shaves < 1 ? "< 1" : this._number(shaves),
        unit: few ? "device_shave" : "device_shaves",
      };
    }
    const tone = { ok: "good", warn: "warn", bad: "bad" }[level(battery ?? 0, 50, 20)];
    return html`
      <button type="button" class="device"
              @click="${() => this._fireMoreInfo(this._entities?.[shaves === null ? "battery" : "remaining_shaves"])}">
        <svg class="${tone}" viewBox="${DEVICE_VIEW}" aria-hidden="true">
          ${deviceDrawing({
            oneblade: this._isOneBlade, battery, locked: view.mode === "locked",
            clean: this._stateVal("notification_clean_reminder") === "on",
          })}
        </svg>
        <span>
          <span class="sub">${this._t(text.label)}</span>
          <span class="device-value">${text.value}</span>
          ${text.unit ? html`<span class="device-unit">${this._t(text.unit)}</span>` : ''}
        </span>
      </button>
    `;
  }

  _renderLastShave() {
    const { days, seconds, segments } = this._lastShaveData();
    const when = this._when(days, "when");
    if (!when && !seconds) return '';
    const total = segments.reduce((sum, [, s]) => sum + s, 0);
    const known = segments.reduce((sum, [state, s]) => sum + (state === "unknown" ? 0 : s), 0);
    const shares = Object.entries(COURSE).map(([state, look]) => ({
      ...look, percent: Math.round((100 * segments.reduce((sum, [of, s]) => sum + (of === state ? s : 0), 0)) / known),
    })).filter((share) => share.percent > 0);
    return html`
      <button type="button" class="last" @click="${() => this._fireMoreInfo(this._entities?.last_shave ?? this._entities?.shaving_time)}">
        <span class="last-head">
          <span class="hint-title">${this._t("last_shave")}${seconds ? ` · ${formatTime(seconds)}` : ''}</span>
          <span class="sub">${when}</span>
        </span>
        ${total > 0 ? html`
          <span class="course" aria-hidden="true">
            ${segments.map(([state, s]) => html`<span class="${COURSE[state]?.tone || ''}" style="flex-grow:${s}"></span>`)}
          </span>
          <span class="shares">
            ${shares.map((share) => html`
              <span class="share ${share.tone}">${this._t((this._isOneBlade && share.speedLabel) || share.label)} ${this._percent(share.percent)}</span>`)}
          </span>` : ''}
      </button>
    `;
  }

  _clearNotification(key) {
    if (!this._hass) return;
    if (!this._dismissed) this._dismissed = new Set();
    this._dismissed.add(key);
    this.requestUpdate();
    const device = this._hass.devices?.[this.config.device_id];
    const entryId = configEntryIds(device)[0];
    this._hass.callService("philips_shaver", "acknowledge_notification", {
      notification: key,
      ...(entryId ? { entry_id: entryId } : {}),
    });
  }

  // ---------- Connecting, before the first values ----------
  _renderConnecting() {
    return html`
      <div class="connecting">
        <span class="connecting-ring"></span>
        <span class="connecting-ring"></span>
        <span class="connecting-ring"></span>
        ${this._path("bluetooth")}
      </div>
    `;
  }

  // ---------- Shaving ----------
  _renderShaving(view) {
    const time = formatTime(this._elapsed ?? this._numState("shaving_time", 0));
    if (!view.coach) {
      return html`
        <div class="time-only">
          ${view.attachment ? html`<div class="verdict">${this._t(`load_${view.attachment}`)}</div>` : ''}
          <div class="time">${time}</div>
        </div>`;
    }
    return html`
      ${view.coach === "speed" ? this._renderSpeed(view, time) : this._renderPressure(view, time)}
      ${view.coach === "pressure" && this._entities?.motion_type ? this._renderMotion() : html`<div class="spacer"></div>`}
    `;
  }

  _renderPressure(view, time) {
    // The limits belong to the mode the shaver is in.
    const base = this._attr("shaving_mode", "pressure_base_value", PRESSURE_LIMITS.base);
    const low = this._attr("shaving_mode", "pressure_limit_low", PRESSURE_LIMITS.low);
    const high = this._attr("shaving_mode", "pressure_limit_high", PRESSURE_LIMITS.high);
    const verdict = view.verdict || "no_contact";
    return this._renderGauge({
      value: this._numState("pressure", 0), max: high * PRESSURE_SCALE,
      zones: [
        { to: base, key: "no_contact", tone: "off" },
        { to: low, key: "too_low", tone: "active" },
        { to: high, key: "optimal", tone: "good" },
        { to: high * PRESSURE_SCALE, key: "too_high", tone: "bad" },
      ],
      verdict, label: this._t(`pressure_${verdict}`), time, edges: ["gauge_low", "gauge_high"], entity: "pressure",
    });
  }

  _renderSpeed(view, time) {
    const limit = this._attr("speed", "threshold_high", SPEED_LIMIT);
    const verdict = view.verdict || "none";
    return this._renderGauge({
      value: this._numState("speed", 0), max: limit * SPEED_SCALE,
      zones: [
        { to: limit, key: "optimal", tone: "good" },
        { to: limit * SPEED_SCALE, key: "too_fast", tone: "warn" },
      ],
      verdict, label: this._t(`speed_${verdict}`), time, edges: ["gauge_slow", "gauge_fast"], entity: "speed",
    });
  }

  // A half circle of zones with a marker on it, the verdict and the time inside.
  _renderGauge({ value, max, zones, verdict, label, time, edges, entity }) {
    const [cx, cy, r] = [140, 134, 112];
    const angle = (v) => 180 + 180 * Math.max(0, Math.min(1, v / max));
    // The color follows the verdict, the position the reading.
    const tone = zones.find((z) => z.key === verdict)?.tone || "off";
    const mark = pointOn(cx, cy, r, angle(value));
    let from = 0;
    const arcs = zones.map((zone, i) => {
      const start = angle(from) + (i ? 1.3 : 0);
      const end = angle(zone.to) - (i < zones.length - 1 ? 1.3 : 0);
      from = zone.to;
      return svg`<path class="zone ${zone.tone} ${zone.key === verdict ? 'current' : ''}" d="${arcPath(cx, cy, r, start, Math.max(start, end))}"/>`;
    });
    return html`
      <button type="button" class="gauge" @click="${() => this._fireMoreInfo(this._entities?.[entity])}">
        <svg viewBox="0 0 280 148" aria-hidden="true">
          ${arcs}
          <circle class="mark-edge" cx="${mark.x}" cy="${mark.y}" r="13"/>
          <circle class="mark ${tone}" cx="${mark.x}" cy="${mark.y}" r="8.5"/>
        </svg>
        <span class="gauge-center">
          <span class="verdict ${tone}">${label}</span>
          <span class="time">${time}</span>
        </span>
        <span class="gauge-edges"><span>${this._t(edges[0])}</span><span>${this._t(edges[1])}</span></span>
      </button>
    `;
  }

  _renderMotion() {
    const motion = this._stateVal("motion_type", "no_motion");
    const look = {
      small_circle: { icon: "circle_motion", tone: "good" },
      large_stroke: { icon: "stroke_motion", tone: "warn" },
    }[motion] || { icon: "hand" };
    return html`<div class="hints">${this._renderHint({
      ...look, title: this._t(`motion_${motion}`), sub: this._t(`motion_${motion}_sub`), entity: "motion_type",
    })}</div>`;
  }

  // ---------- Charging ----------
  _renderCharging(view) {
    const battery = this._numState("battery", 0);
    const shaves = this._numState("remaining_shaves", null);
    const bubbles = [
      { size: 3, top: 20, left: 15, dur: 2.5, delay: 0 },
      { size: 5, top: 45, left: 30, dur: 3, delay: 0.8 },
      { size: 2, top: 65, left: 50, dur: 2.2, delay: 1.5 },
      { size: 4, top: 35, left: 10, dur: 3.5, delay: 2 },
    ];
    let sub = this._t(view.state);
    if (shaves >= 2) sub = this._t("ready_shaves").replace("{n}", this._number(shaves));
    else if (shaves >= 1) sub = this._t("ready_shaves_one");
    return html`
      <button type="button" class="charging ${view.full || battery >= 100 ? 'full' : ''}"
              @click="${() => this._fireMoreInfo(this._entities?.battery)}">
        <span class="cell" aria-hidden="true">
          <span class="cell-body">
            <span class="cell-fill" style="width:${battery}%">
              <span class="wave"><svg viewBox="0 0 14 200" preserveAspectRatio="none">
                <path d="M7,0 Q0,12.5 7,25 Q14,37.5 7,50 Q0,62.5 7,75 Q14,87.5 7,100 Q0,112.5 7,125 Q14,137.5 7,150 Q0,162.5 7,175 Q14,187.5 7,200 L0,200 L0,0 Z"/>
              </svg></span>
              ${bubbles.map(b => html`<span class="bubble" style="width:${b.size}px;height:${b.size}px;top:${b.top}%;left:${b.left}%;animation-duration:${b.dur}s;animation-delay:${b.delay}s"></span>`)}
            </span>
            <span class="bolt">${this._path("bolt")}</span>
          </span>
          <span class="cell-cap"></span>
        </span>
        <span class="big">${this._percent(battery)}</span>
        <span class="sub">${sub}</span>
      </button>
    `;
  }

  // ---------- Cleaning ----------
  _renderCleaning() {
    const progress = Math.max(0, Math.min(100, this._numState("cleaning_progress", 0)));
    const ring = (f) => arcPath(88, 88, 78, 135, 135 + 270 * f);
    return html`
      <button type="button" class="cleaning" @click="${() => this._fireMoreInfo(this._entities?.cleaning_progress)}">
        <svg viewBox="0 0 176 160" aria-hidden="true">
          <path class="ring" d="${ring(1)}"/>
          ${progress > 0 ? svg`<path class="ring done" d="${ring(progress / 100)}"/>` : ''}
        </svg>
        <span class="cleaning-center">
          ${this._path("droplet")}
          <span class="big">${this._percent(progress)}</span>
          <span class="sub">${this._t("cleaning_label")}</span>
        </span>
      </button>
    `;
  }

  // ---------- Styles ----------
  static get styles() {
    return unsafeCSS(styles);
  }

  // ---------- Config form ----------
  static getConfigForm() {
    return {
      schema: [
        {
          name: "title",
          selector: { text: {} },
        },
        {
          name: "show_model",
          selector: { boolean: {} },
          default: true,
        },
        {
          name: "compact",
          selector: { boolean: {} },
          default: false,
        },
        {
          name: "device_id",
          required: true,
          selector: {
            device: {
              filter: [{ integration: "philips_shaver" }],
              entity: [{ domain: "sensor", device_class: "battery" }],
              multiple: false,
            },
          },
        },
      ],
      // HA ignores schema `label` and passes only `localize` here. It calls
      // this as a method of its form editor element, so `this.hass` is the
      // editor's hass (t() falls back to the global hass otherwise).
      computeLabel(schema) {
        const key = CONFIG_LABEL_KEYS[schema.name];
        return key ? t(this?.hass, key) : undefined;
      },
    };
  }

  static getStubConfig(hass) {
    const entry = Object.values(hass.entities).find(
      (e) => e.platform === "philips_shaver" && e.translation_key === "battery"
    );
    return { device_id: entry ? entry.device_id : "" };
  }
}
