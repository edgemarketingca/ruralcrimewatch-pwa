import { menu } from '~/constants'

function isExternal(item: { _path?: string }) {
  return /^https?:\/\//.test(item._path ?? '')
}

export async function useMenu() {
  const { data } = await useAsyncData('navigation', async () =>
    (await queryCollection('content').where('nav', '=', true).all())
      .map(page => ({ ...page, _path: page.path })))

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
