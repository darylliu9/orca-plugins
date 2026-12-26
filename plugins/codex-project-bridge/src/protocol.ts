export type Project = {
  name: string
  path: string
  expanded: boolean
  kind: 'git' | 'folder'
  status: 'available' | 'existing' | 'unavailable'
}

export type Snapshot = {
  projects: Project[]
  count: number
  source: 'SQLite' | 'JSON'
}

export type ImportResult = { path: string; status: 'added' | 'existing' | 'failed'; message?: string }

declare module 'orca' {
  interface PluginRequests {
    'projects.scan': { output: Snapshot }
    'projects.add': { input: { paths: string[] }; output: ImportResult[] }
  }
}
