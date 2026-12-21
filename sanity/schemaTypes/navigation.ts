import { defineArrayMember, defineField, defineType } from 'sanity'

const LINK_HELP =
  'A page on this site (e.g. /faq or /#events) or a full web address (e.g. https://timing.eightmile.run/...). Web addresses open in a new tab.'

function validLink(value?: string) {
  if (!value) return true
  return /^(\/|#|https?:\/\/|mailto:|tel:)/.test(value.trim())
    ? true
    : 'Start with / for a page on this site, or https:// for another website'
}

/** A single link: a label and where it goes */
export const navLink = defineType({
  name: 'navLink',
  title: 'Link',
  type: 'object',
  fields: [
    defineField({ name: 'label', title: 'Label', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({
      name: 'link',
      title: 'Link',
      type: 'string',
      description: LINK_HELP,
      validation: (Rule) => Rule.required().custom(validLink),
    }),
  ],
  preview: {
    select: { title: 'label', subtitle: 'link' },
  },
})

/** A heading in a dropdown (e.g. a year) with links underneath it */
export const navGroup = defineType({
  name: 'navGroup',
  title: 'Group',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Heading',
      type: 'string',
      description: 'e.g. 2026',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'links',
      title: 'Links',
      type: 'array',
      of: [defineArrayMember({ type: 'navLink' })],
    }),
  ],
  preview: {
    select: { title: 'label', links: 'links' },
    prepare: ({ title, links }) => ({
      title,
      subtitle: `${links?.length ?? 0} link${links?.length === 1 ? '' : 's'}`,
    }),
  },
})

export default defineType({
  name: 'navigation',
  title: 'Navigation',
  type: 'document',
  fields: [
    defineField({
      name: 'items',
      title: 'Menu items',
      description:
        'The links across the top of the site, in order. Give an item a dropdown to turn it into a menu (e.g. Results → 2026 → race links).',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'navItem',
          title: 'Menu item',
          type: 'object',
          fields: [
            defineField({ name: 'label', title: 'Label', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({
              name: 'link',
              title: 'Link',
              type: 'string',
              description: `${LINK_HELP} Leave blank if this item only opens a dropdown.`,
              validation: (Rule) => Rule.custom(validLink),
            }),
            defineField({
              name: 'dropdown',
              title: 'Dropdown',
              description: 'Optional. Add groups (e.g. a year with race links underneath) and/or single links.',
              type: 'array',
              of: [defineArrayMember({ type: 'navGroup' }), defineArrayMember({ type: 'navLink' })],
            }),
            defineField({
              name: 'outlined',
              title: 'Show as outlined button',
              description: 'Draws a border round this item, like the Official Merch Partner link.',
              type: 'boolean',
              initialValue: false,
            }),
          ],
          validation: (Rule) =>
            Rule.custom((item: { link?: string; dropdown?: unknown[] } | undefined) =>
              !item || item.link || item.dropdown?.length ? true : 'Add a link or a dropdown'
            ),
          preview: {
            select: { title: 'label', link: 'link', dropdown: 'dropdown', outlined: 'outlined' },
            prepare: ({ title, link, dropdown, outlined }) => ({
              title: outlined ? `${title} (button)` : title,
              subtitle: dropdown?.length ? `Dropdown · ${dropdown.length} item${dropdown.length === 1 ? '' : 's'}` : link,
            }),
          },
        }),
      ],
    }),
  ],
  preview: {
    prepare: () => ({ title: 'Navigation' }),
  },
})
