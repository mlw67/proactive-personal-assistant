/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
// In-memory stand-in for the Host storage-domain handle. The real contract is
// get/put/delete/entries plus global.get/set; this lets the engine tests run
// with plain Node and no installed DSH packages.
import { DEFAULT_SETTINGS } from '../lib/constants.js'

export function createMemoryDomain() {
  const tables = new Map()
  const getTable = (name) => {
    if (!tables.has(name)) tables.set(name, new Map())
    const map = tables.get(name)
    return {
      get: (key) => map.get(key),
      entries: () => map.entries(),
      keys: () => map.keys(),
      get size() { return map.size },
      put: async (key, value) => { map.set(key, value) },
      delete: async (key) => map.delete(key),
    }
  }
  let value = {
    schemaVersion: 1, createdAt: null, updatedAt: null,
    nextTaskNumber: 1, nextNoticeNumber: 1, nextDecisionNumber: 1,
    nextRunNumber: 1, nextEventSeq: 1, consoleSessionId: null,
    mode: 'active', settings: { ...DEFAULT_SETTINGS }, lastAutonomyWakeAt: null,
  }
  return {
    table: getTable,
    global: {
      get: () => value,
      set: async (next) => { value = next },
    },
  }
}

/** A local-time millisecond helper, so due-date rules are timezone independent. */
export function localMs(year, month, day, hour = 10, minute = 0) {
  return new Date(year, month - 1, day, hour, minute, 0, 0).getTime()
}

export function count(domain, table) {
  return domain.table(table).size
}
