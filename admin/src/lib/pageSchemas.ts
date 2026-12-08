/**
 * Schema-driven page editing.
 *
 * The generic block editor in Pages.tsx (heading/paragraph/image/button/
 * accordion, freely add/remove/reorder) works for simple content, but the
 * home page's sections are specific layouts (a hero grid, a 3-card poster
 * row, a 6-card pillar grid, etc.) that need to keep their exact existing
 * HTML/CSS structure — a freeform block list can't reproduce that.
 *
 * Instead, a page with a registered schema here gets a tailored form: one
 * section per schema entry, with typed fields (text/textarea/image/repeat)
 * matching exactly what that section of the page actually shows. Still
 * stored in the same pages.content jsonb column, as an array of
 * {id, type, ...fields} objects (one per schema section, in schema order)
 * so it fits the existing PageBlock type and the existing history/restore
 * plumbing needs no changes.
 *
 * Repeat fields (the 3 posters, 6 pillar cards, 3 stats) have a fixed item
 * count for now — editing each item's content is supported, adding or
 * removing items is not. Revisit if a page actually needs that.
 */

export type FieldType = 'text' | 'textarea' | 'image'

export interface FieldSchema {
  key: string
  label: string
  type: FieldType
  placeholder?: string
}

export interface RepeatFieldSchema {
  key: string
  label: string
  type: 'repeat'
  itemLabel: string
  itemCount: number
  fields: FieldSchema[]
}

export type SectionField = FieldSchema | RepeatFieldSchema

export interface SectionSchema {
  key: string
  label: string
  fields: SectionField[]
}

export interface PageSchema {
  slug: string
  sections: SectionSchema[]
}

const sectionIntro = (key: string, label: string, buttonCount: 0 | 1 | 2, extra: SectionField[] = []): SectionSchema => ({
  key,
  label,
  fields: [
    { key: 'eyebrow', label: 'Eyebrow', type: 'text' },
    { key: 'heading', label: 'Heading', type: 'text' },
    { key: 'paragraph', label: 'Paragraph', type: 'textarea' },
    ...extra,
    ...(buttonCount >= 1
      ? [
          { key: 'button1_label', label: 'Button 1 text', type: 'text' as const },
          { key: 'button1_href', label: 'Button 1 link', type: 'text' as const },
        ]
      : []),
    ...(buttonCount >= 2
      ? [
          { key: 'button2_label', label: 'Button 2 text', type: 'text' as const },
          { key: 'button2_href', label: 'Button 2 link', type: 'text' as const },
        ]
      : []),
  ],
})

export const HOME_PAGE_SCHEMA: PageSchema = {
  slug: 'home',
  sections: [
    {
      key: 'hero',
      label: 'Hero',
      fields: [
        { key: 'kicker', label: 'Kicker text', type: 'text' },
        { key: 'heading_main', label: 'Heading — line 1', type: 'text' },
        { key: 'heading_highlight', label: 'Heading — line 2 (highlighted)', type: 'text' },
        { key: 'heading_tagline', label: 'Heading — line 3 (italic)', type: 'text' },
        { key: 'lead', label: 'Lead paragraph', type: 'textarea' },
        { key: 'button1_label', label: 'Button 1 text', type: 'text' },
        { key: 'button1_href', label: 'Button 1 link', type: 'text' },
        { key: 'button2_label', label: 'Button 2 text', type: 'text' },
        { key: 'button2_href', label: 'Button 2 link', type: 'text' },
        { key: 'video_caption', label: 'Welcome video caption', type: 'text' },
      ],
    },
    {
      key: 'stats',
      label: 'Stats Band',
      fields: [
        { key: 'churches_label', label: '"Churches" stat label', type: 'text' },
        { key: 'districts_value', label: '"Districts" stat value', type: 'text' },
        { key: 'districts_label', label: '"Districts" stat label', type: 'text' },
        { key: 'cities_label', label: '"Cities" stat label', type: 'text' },
        { key: 'scripture_text', label: 'Scripture quote', type: 'textarea' },
        { key: 'scripture_citation', label: 'Scripture citation', type: 'text' },
      ],
    },
    sectionIntro('spotlight_intro', 'Spotlight Section Header', 2, [
      { key: 'caption', label: 'Helper caption below the flyers', type: 'text' },
    ]),
    {
      key: 'posters',
      label: 'District Quick-Link Posters',
      fields: [
        {
          key: 'items',
          label: 'Posters',
          type: 'repeat',
          itemLabel: 'Poster',
          itemCount: 3,
          fields: [
            { key: 'image', label: 'Background image', type: 'image' },
            { key: 'tag', label: 'Tag', type: 'text' },
            { key: 'big_text', label: 'Large text (press Enter for a line break)', type: 'textarea' },
            { key: 'heading', label: 'Heading', type: 'text' },
            { key: 'body', label: 'Body text', type: 'textarea' },
            { key: 'link_label', label: 'Link text', type: 'text' },
            { key: 'href', label: 'Link URL', type: 'text' },
          ],
        },
      ],
    },
    {
      key: 'bishop_welcome',
      label: 'Bishop Welcome',
      fields: [
        { key: 'image', label: 'Portrait photo', type: 'image' },
        { key: 'eyebrow', label: 'Eyebrow', type: 'text' },
        { key: 'heading', label: 'Heading', type: 'text' },
        { key: 'role_line', label: 'Role line', type: 'text' },
        { key: 'paragraph1', label: 'Paragraph 1', type: 'textarea' },
        { key: 'paragraph2', label: 'Paragraph 2', type: 'textarea' },
        { key: 'quote', label: 'Quote', type: 'textarea' },
        { key: 'button_label', label: 'Button text', type: 'text' },
        { key: 'button_href', label: 'Button link', type: 'text' },
      ],
    },
    {
      key: 'pillars',
      label: 'Pillars',
      fields: [
        { key: 'background_image', label: 'Section background image', type: 'image' },
        { key: 'eyebrow', label: 'Eyebrow', type: 'text' },
        { key: 'heading_line1', label: 'Heading — line 1', type: 'text' },
        { key: 'heading_line2', label: 'Heading — line 2', type: 'text' },
        { key: 'intro_text', label: 'Intro sentence', type: 'textarea' },
        { key: 'intro_link_label', label: 'Intro link text', type: 'text' },
        {
          key: 'cards',
          label: 'Pillar cards',
          type: 'repeat',
          itemLabel: 'Pillar',
          itemCount: 6,
          fields: [
            { key: 'image', label: 'Photo', type: 'image' },
            { key: 'title', label: 'Title', type: 'text' },
            { key: 'description', label: 'Description', type: 'textarea' },
          ],
        },
      ],
    },
    sectionIntro('districts_intro', 'Districts Section Header', 0),
    sectionIntro('featured_intro', 'Featured Churches Section Header', 1),
    {
      key: 'cta',
      label: 'Closing Call to Action',
      fields: [
        { key: 'eyebrow', label: 'Eyebrow', type: 'text' },
        { key: 'heading', label: 'Heading', type: 'text' },
        { key: 'paragraph', label: 'Paragraph', type: 'textarea' },
        { key: 'button1_label', label: 'Button 1 text', type: 'text' },
        { key: 'button1_href', label: 'Button 1 link', type: 'text' },
        { key: 'button2_label', label: 'Button 2 text', type: 'text' },
        { key: 'button2_href', label: 'Button 2 link', type: 'text' },
      ],
    },
  ],
}

const SCHEMAS_BY_SLUG: Record<string, PageSchema> = {
  home: HOME_PAGE_SCHEMA,
}

export function getPageSchema(slug: string): PageSchema | null {
  return SCHEMAS_BY_SLUG[slug] ?? null
}
