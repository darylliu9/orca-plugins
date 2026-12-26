import { defineCheck } from 'orca/testing'
import type { Snapshot } from './protocol'

const demo: Snapshot = {
  count: 5,
  source: 'SQLite',
  projects: [
    { name: 'Atlas', path: '/work/atlas', expanded: true, kind: 'git', status: 'available' },
    { name: 'Notes', path: '/work/notes', expanded: true, kind: 'folder', status: 'available' },
    { name: 'Studio', path: '/work/studio', expanded: false, kind: 'git', status: 'available' },
    { name: 'Archive', path: '/work/archive', expanded: false, kind: 'folder', status: 'existing' },
    { name: 'Offline', path: '/work/offline', expanded: false, kind: 'folder', status: 'unavailable' }
  ]
}

export default defineCheck({
  demo: { requests: { 'projects.scan': demo } },
  empty: { requests: { 'projects.scan': { ...demo, count: 0, projects: [] } } }
})
