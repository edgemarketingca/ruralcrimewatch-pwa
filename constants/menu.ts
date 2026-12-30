import type { Menu } from '~/types'

export const menu: Menu[] = [
  {
    title: 'Home',
    metatitle: 'Home',
    icon: 'ph:house-duotone',
    target: '_self',
    _path: '/',
  },
  {
    title: 'News & Updates',
    metatitle: 'News & Updates',
    icon: 'ph:newspaper-duotone',
    target: '_self',
    _path: '/updates',
  },
  {
    title: 'Online Crime Reporting',
    metatitle: 'Online Crime Reporting',
    icon: 'ph:cursor-click-duotone',
    target: '_blank',
    _path: 'https://ocre-sielc.rcmp-grc.gc.ca/alberta',
  },
  {
    title: 'Join Our Newsletter',
    metatitle: 'Join Our Newsletter',
    icon: 'ph:envelope-simple-duotone',
    target: '_blank',
    _path: 'https://www.ruralcrimewatch.ab.ca/join-our-newsletter',
  },
]

// Sidebar "Feature Resources" section, between the pages and External Resources.
// (Ask Jamie, the chapter map and the two RCMP maps.)
export const featureMenu: Menu[] = [
  {
    title: 'Ask Jamie',
    metatitle: 'Ask Jamie',
    icon: 'ph:chats-circle-duotone',
    target: '_self',
    _path: '/jamie',
  },
  {
    title: 'Find Your Chapter',
    metatitle: 'Find Your Chapter',
    icon: 'ph:map-pin-duotone',
    target: '_self',
    _path: '/find-your-chapter',
  },
  {
    title: 'RCMP Crime Map',
    metatitle: 'RCMP Crime Map',
    icon: 'ph:map-trifold-duotone',
    target: '_self',
    _path: '/map',
  },
  {
    title: 'RCMP Boundary Map',
    metatitle: 'RCMP Boundary Map',
    icon: 'ph:map-pin-area-duotone',
    target: '_self',
    _path: '/boundary-map',
  },
]

export const mobileMenu: Menu[] = [
  {
    title: '', // home
    metatitle: 'Home',
    icon: 'ph:house-duotone',
    target: '_self',
    _path: '/',
  },
  {
    title: '', // 'News',
    metatitle: 'News & Updates',
    icon: 'ph:newspaper-duotone',
    target: '_self',
    _path: '/updates',
  },
  {
    title: '', // 'Crime Map',
    metatitle: 'Crime Map',
    icon: 'ph:map-trifold-duotone',
    target: '_self',
    _path: '/map',
  },
  {
    title: '', // 'Ask Jamie',
    metatitle: 'Ask Jamie',
    icon: 'ph:chats-circle-duotone',
    target: '_self',
    _path: '/jamie',
  },

  /*
  {
    title: 'Newsletter',
    metatitle: 'Newsletter',
    icon: 'i-ic-outline-mark-email-unread',
    target: '_blank',
    _path: 'https://www.ruralcrimewatch.ab.ca/join-our-newsletter',
  },
  */
]
