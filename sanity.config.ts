import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './sanity/schemaTypes'
import { structure } from './sanity/structure'
import { exportTool } from './sanity/tools/exportTool'

const PRIVATE_TYPES = ['subscriber', 'runClubSubscriber', 'enquiry', 'volunteer']

export default defineConfig({
  name: 'default',
  title: 'The Trail Run Collective',

  projectId: 'x0eosm5j',
  dataset: 'production',

  basePath: '/studio',

  plugins: [structureTool({ structure })],

  tools: [exportTool],

  schema: {
    types: schemaTypes,
  },

  document: {
    // Personal data only arrives through the site's forms, which store it privately.
    // Records made by hand in Studio would get public IDs, so don't offer "create".
    newDocumentOptions: (prev) => prev.filter((t) => !PRIVATE_TYPES.includes(t.templateId)),
  },
})
