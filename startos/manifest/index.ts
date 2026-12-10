import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'mousehole',
  title: 'MouseHole',
  license: 'MIT',
  packageRepo: 'https://github.com/sovsender/mousehole-startos',
  upstreamRepo: 'https://github.com/t-mart/mousehole',
  marketingUrl: 'https://github.com/t-mart/mousehole',
  donationUrl: null,
  description: { short, long },
  volumes: ['main'],
  images: {
    mousehole: {
      source: { dockerTag: 'tmmrtn/mousehole:0.6.0' },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
