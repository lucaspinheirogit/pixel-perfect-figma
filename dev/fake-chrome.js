/**
 * A tiny fake of the chrome.* extension APIs Pixel Perfect Overlay uses, so the real built
 * extension in dist/ can run in a normal browser tab (see dev/harness.html).
 *
 * - chrome.storage.local / session with onChanged
 * - chrome.runtime.sendMessage / onMessage (popup ⇄ background)
 * - chrome.tabs.query: the "active tab" is the harness's page iframe
 * - chrome.commands.onCommand: call `fakeChrome.commands._fire('toggle-overlay')` to simulate the shortcut
 * - chrome.scripting.executeScript: runs files or serialised functions inside that iframe,
 *   the way Chrome does (functions are stringified, args JSON-cloned)
 */
export function createFakeChrome({ getTab, distUrl, log = () => {} }) {
  const clone = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)))
  const changeListeners = new Set()

  function storageArea(name) {
    const data = {}
    const emit = (changes) => changeListeners.forEach((l) => l(clone(changes), name))
    return {
      _data: data,
      async get(keys) {
        const list = keys == null ? Object.keys(data) : [].concat(keys)
        return clone(Object.fromEntries(list.filter((k) => k in data).map((k) => [k, data[k]])))
      },
      async set(items) {
        const changes = {}
        for (const [k, v] of Object.entries(items)) {
          changes[k] = { oldValue: data[k], newValue: v }
          data[k] = clone(v)
        }
        emit(changes)
      },
      async remove(keys) {
        const changes = {}
        for (const k of [].concat(keys)) {
          if (k in data) changes[k] = { oldValue: data[k] }
          delete data[k]
        }
        emit(changes)
      },
    }
  }

  const messageListeners = new Set()
  const commandListeners = new Set()

  const chrome = {
    storage: {
      local: storageArea('local'),
      session: storageArea('session'),
      onChanged: { addListener: (l) => changeListeners.add(l), removeListener: (l) => changeListeners.delete(l) },
    },
    runtime: {
      onMessage: { addListener: (l) => messageListeners.add(l), removeListener: (l) => messageListeners.delete(l) },
      sendMessage(message) {
        log('popup → background', message)
        return new Promise((resolve) => {
          let answered = false
          for (const listener of messageListeners) {
            const keepOpen = listener(clone(message), { id: 'fake' }, (response) => {
              answered = true
              log('background → popup', response)
              resolve(clone(response))
            })
            if (keepOpen !== true && !answered) resolve(undefined)
          }
        })
      },
    },
    commands: {
      onCommand: { addListener: (l) => commandListeners.add(l), removeListener: (l) => commandListeners.delete(l) },
      _fire(name) {
        log('keyboard shortcut', name)
        return Promise.all([...commandListeners].map((l) => l(name)))
      },
    },
    tabs: {
      async query() {
        const tab = getTab()
        return tab ? [{ id: 1, active: true, url: tab.url }] : []
      },
    },
    scripting: {
      async executeScript({ target, files, func, args = [] }) {
        const tab = getTab()
        if (!tab || target.tabId !== 1) throw new Error(`No tab with id: ${target.tabId}`)
        if (tab.restricted) throw new Error(`Cannot access a chrome:// URL`)
        const win = tab.window
        if (files) {
          for (const file of files) {
            log('inject file', file)
            await new Promise((resolve, reject) => {
              const script = win.document.createElement('script')
              script.src = new URL(file, distUrl).href
              script.onload = resolve
              script.onerror = () => reject(new Error(`Could not load file: '${file}'.`))
              win.document.documentElement.appendChild(script)
            })
          }
          return [{ frameId: 0, result: undefined }]
        }
        log(
          'inject func',
          func.name,
          args.map((a) => (typeof a === 'string' && a.length > 60 ? `${a.slice(0, 40)}…` : a)),
        )
        // Re-create the function from its source inside the page, so its globals are the page's.
        const fn = win.eval(`(${func.toString()})`)
        const result = await fn(...clone(args))
        return [{ frameId: 0, result: clone(result) }]
      },
    },
  }
  return chrome
}
