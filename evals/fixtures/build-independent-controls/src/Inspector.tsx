export type SchemaField = { name: string; type: 'text' | 'email'; required: boolean; managed?: boolean }
export type InspectorProps = { value: SchemaField; onChange: (value: SchemaField) => void; onRemove: () => void }

export function Inspector(_props: InspectorProps) {
  return null
}
