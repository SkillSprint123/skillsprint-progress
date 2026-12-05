import { demoApiBaseUrl } from './api/demoApi'
import { mount } from './index'
import { registerStandaloneFonts } from './styles/registerStandaloneFonts'

const host = document.getElementById('progress')
if (!host) throw new Error('Missing Progress container')
const removeFonts = registerStandaloneFonts(host)

const scenario = new URLSearchParams(location.search).get('demo')
const apiBaseUrl =
  scenario === 'empty' || scenario === 'error'
    ? `${demoApiBaseUrl}/${scenario}`
    : demoApiBaseUrl
const instance = mount(host, {
  basePath: '/',
  apiBaseUrl,
  user: null,
  navigate() {},
})

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    instance.unmount()
    removeFonts()
  })
}
