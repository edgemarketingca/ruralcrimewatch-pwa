import { menu } from '~/constants'

function isExternal(item: { _path?: string }) {
  return /^https?:\/\//.test(item._path ?? '')
}

export async function useMenu() {
  const { data } = await useAsyncData('navigation', () => queryContent('/').where({ nav: true }).find())

  const menus = computed(() => {
    return [
      ...menu,
      ...data.value ?? [],
    ]
  })

  // Pages inside the app first; links that open another website are listed
  // separately under "External Resources".
  const appMenus = computed(() => menus.value.filter(item => !isExternal(item)))
  const externalMenus = computed(() => menus.value.filter(item => isExternal(item)))

  return {
    menus,
    appMenus,
    externalMenus,
  }
}
