import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { JSDOM, ResourceLoader } from 'jsdom'

const require = createRequire(import.meta.url)
const scripts = {
  '/system.js': await readFile(require.resolve('systemjs/dist/system.min.js')),
  '/index.js': await readFile(new URL('../dist/index.js', import.meta.url)),
}
const origin = 'http://skillsprint.test'
class BuildResources extends ResourceLoader {
  fetch(url) {
    const request = new URL(url)
    if (
      request.origin !== origin ||
      !Object.hasOwn(scripts, request.pathname)
    ) {
      return Promise.reject(new Error(`Unexpected build resource: ${url}`))
    }
    return Promise.resolve(scripts[request.pathname])
  }
}
const { window } = new JSDOM(
  `<script src="/system.js"></script><main><aside>Оболочка</aside></main>`,
  { url: origin, resources: new BuildResources(), runScripts: 'dangerously' },
)
try {
  assert.ok(window.document.querySelector('main'))
  await new Promise((resolve, reject) => {
    window.addEventListener('load', resolve, { once: true })
    window.document
      .querySelector('script')
      .addEventListener('error', reject, { once: true })
  })
  const {
    default: component,
    contractVersion,
    mount,
    unmount,
  } = await window.System.import('/index.js')
  assert.equal(contractVersion, 1)
  assert.equal(typeof mount, 'function')

  const host = window.document.querySelector('main')
  const sibling = host.firstElementChild
  const instance = mount(host, {
    basePath: '/skillsprint',
    apiBaseUrl: 'demo://progress',
    user: null,
    navigate() {},
  })
  assert.equal(typeof instance.unmount, 'function')
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      observer.disconnect()
      reject(new Error('Progress content did not appear'))
    }, 5000)
    const observer = new window.MutationObserver(() => {
      if (!host.textContent.includes('Практика за неделю')) return
      observer.disconnect()
      clearTimeout(timer)
      resolve()
    })
    observer.observe(host, { subtree: true, childList: true })
  })
  assert.ok(host.querySelector('style')?.textContent)
  await instance.unmount()
  await instance.unmount()
  assert.deepEqual([...host.children], [sibling])
  assert.equal(host.querySelector('style'), null)
  assert.equal(typeof component.default, 'function')
  assert.equal(typeof unmount, 'function')
  mount(component.default, host, { push() {} })
  assert.ok(host.querySelector('[data-skillsprint-progress]'))
  unmount()
  assert.deepEqual([...host.children], [sibling])
  console.log(
    'SystemJS: nano v1 и Fire.app, монтирование и очистка подтверждены',
  )
} finally {
  window.close()
}
