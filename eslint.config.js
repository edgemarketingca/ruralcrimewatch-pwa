import antfu from '@antfu/eslint-config'

export default antfu({
  // Bulk datasets (RCMP district boundaries, detachment list), not
  // hand-written code: reformatting them only bloats the files and diffs.
  ignores: ['data/**'],
})
