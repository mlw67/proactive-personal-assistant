/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
// DSH 0.4 moved a Workspace's directory into its default environment. Keep
// the read pure so plugin wiring and tests do not need a running Host.

/** The main directory of one workspace, on DSH 0.4+ or legacy 0.3 shapes. */
export function workspaceMainDirectory(workspace, registry) {
  if (!workspace || typeof workspace !== 'object') return null
  const environments = registry && registry.environments
  if (environments && typeof environments.mainDirectory === 'function' && workspace.defaultEnvironmentId) {
    try {
      const directory = environments.mainDirectory(workspace.defaultEnvironmentId)
      if (typeof directory === 'string' && directory) return directory
    } catch {}
  }
  // Compatibility with pre-0.4 Workspace records. DSH 0.4 removed `path`.
  return typeof workspace.path === 'string' && workspace.path ? workspace.path : null
}

/** The first workspace's main directory, or null when none can be read. */
export function firstWorkspaceDirectory(registry) {
  try {
    if (!registry || typeof registry.list !== 'function') return null
    const list = registry.list()
    if (!Array.isArray(list)) return null
    for (const workspace of list) {
      const directory = workspaceMainDirectory(workspace, registry)
      if (directory) return directory
    }
  } catch {}
  return null
}
