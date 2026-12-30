import { featureMenu, menu } from '~/constants'

function isExternal(item: { _path?: string }) {
  return /^https?:\/\//.test(item._path ?? '')
}

export async function useMenu() {
  const { data } = await useAsyncData('navigation', async () =>
    (await queryCollection('content').where('nav', '=', true).order('stem', 'ASC').all())
      .map(page => ({ ...page, _path: page.path })))

  const menus = computed(() => {
    return [
      ...menu,
      ...data.value ?? [],
    ]
  })

  // Sidebar sections: pages inside the app; "Feature Resources" (Ask Jamie, the chapter map and
  // the two RCMP maps); then links that open another website, under
  // "External Resources".
  const appMenus = computed(() => menus.value.filter(item => !isExternal(item)))
  const featureMenus = featureMenu
  const externalMenus = computed(() => menus.value.filter(item => isExternal(item)))

  return {
    menus,
    appMenus,
    featureMenus,
    externalMenus,
  }
}
