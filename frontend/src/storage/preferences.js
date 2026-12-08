const key = 'polytech.preferences.v1'
export function preferences() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '{}')
    return {
      group: typeof data.group === 'string' ? data.group : '',
      theme: ['light', 'dark'].includes(data.theme) ? data.theme : 'system',
      view: ['day', 'week'].includes(data.view) ? data.view : 'day',
      panel: data.panel !== false
    }
  } catch {
    return { group: '', theme: 'system', view: 'day', panel: true }
  }
}
export function savePreferences(settings) {
  try {
    localStorage.setItem(key, JSON.stringify(settings))
    return true
  } catch {
    return false
  }
}
