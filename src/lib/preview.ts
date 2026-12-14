/**
 * Branch previews are built with VITE_PREVIEW=<branch> and served under
 * /preview/<branch>/ on the same site as the live app. Pages on the same
 * origin share browser storage, so a preview keeps its data under its own keys
 * and never reads or writes the live app's.
 */
export const previewBranch: string = import.meta.env.VITE_PREVIEW ?? ''

/** The storage key a build for `branch` uses: unchanged for the live app (no branch), namespaced for a preview. */
export const branchKey = (key: string, branch: string): string => (branch ? `preview:${branch}:${key}` : key)

/** The storage key for this build. */
export const storageKey = (key: string): string => branchKey(key, previewBranch)
