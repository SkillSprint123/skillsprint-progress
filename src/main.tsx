import { mount } from './index'
import { registerStandaloneFonts } from './styles/registerStandaloneFonts'

const host = document.getElementById('progress')
if (!host) throw new Error('Missing Progress container')
const removeFonts = registerStandaloneFonts(host)

const instance = mount(host, {
  basePath: '/',
  apiBaseUrl: '/api/go',
  user: null,
  navigate() {},
})

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    instance.unmount()
    removeFonts()
  })
}
