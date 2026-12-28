// The config entries a device belongs to. Newer Home Assistant versions name the
// one entry in `config_entry_id`; the old `config_entries` list goes away in 2027.8.
export function configEntryIds(device) {
  if (device?.config_entry_id) return [device.config_entry_id];
  return device?.config_entries || [];
}
