import { ImageUploader } from './ImageUploader'
import type { FieldSchema, SectionField, SectionSchema } from '../lib/pageSchemas'

type SectionData = Record<string, unknown>

function SchemaField({
  field,
  value,
  onChange,
  bucket,
  pathPrefix,
}: {
  field: FieldSchema
  value: unknown
  onChange: (value: unknown) => void
  bucket: string
  pathPrefix: string
}) {
  if (field.type === 'image') {
    return (
      <label>
        {field.label}
        <ImageUploader
          bucket={bucket}
          currentUrl={(value as string) || null}
          pathPrefix={pathPrefix}
          onUploaded={(url) => onChange(url)}
        />
      </label>
    )
  }
  if (field.type === 'textarea') {
    return (
      <label>
        {field.label}
        <textarea
          rows={3}
          value={(value as string) ?? ''}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    )
  }
  return (
    <label>
      {field.label}
      <input
        value={(value as string) ?? ''}
        placeholder={field.placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}

/** Renders one page section's fields (including any fixed-length repeat
 *  groups) against its slice of pages.content, reused for every section a
 *  schema-driven page defines. */
export function SchemaSectionForm({
  schema,
  data,
  onChange,
  bucket,
  pathPrefix,
}: {
  schema: SectionSchema
  data: SectionData
  onChange: (data: SectionData) => void
  bucket: string
  pathPrefix: string
}) {
  function setField(key: string, value: unknown) {
    onChange({ ...data, [key]: value })
  }

  function setRepeatItem(field: SectionField & { type: 'repeat' }, index: number, patch: SectionData) {
    const current = Array.isArray(data[field.key]) ? (data[field.key] as SectionData[]) : []
    const next = [...current]
    next[index] = { ...(next[index] ?? {}), ...patch }
    onChange({ ...data, [field.key]: next })
  }

  return (
    <fieldset className="schema-section">
      <legend>{schema.label}</legend>
      {schema.fields.map((field) => {
        if (field.type === 'repeat') {
          const items = Array.isArray(data[field.key]) ? (data[field.key] as SectionData[]) : []
          return (
            <div key={field.key} className="schema-repeat">
              <h4>{field.label}</h4>
              {Array.from({ length: field.itemCount }).map((_, i) => (
                <div key={i} className="schema-repeat-item">
                  <h5>
                    {field.itemLabel} {i + 1}
                  </h5>
                  {field.fields.map((sub) => (
                    <SchemaField
                      key={sub.key}
                      field={sub}
                      value={items[i]?.[sub.key]}
                      onChange={(v) => setRepeatItem(field, i, { [sub.key]: v })}
                      bucket={bucket}
                      pathPrefix={pathPrefix}
                    />
                  ))}
                </div>
              ))}
            </div>
          )
        }
        return (
          <SchemaField
            key={field.key}
            field={field}
            value={data[field.key]}
            onChange={(v) => setField(field.key, v)}
            bucket={bucket}
            pathPrefix={pathPrefix}
          />
        )
      })}
    </fieldset>
  )
}
