import { supabase } from './supabase'

export async function syncSection(key: string, value: unknown): Promise<void> {
  const { error } = await supabase.from('app_data').upsert({ key, value, updated_at: new Date().toISOString() })
  if (error) throw new Error(`syncSection(${key}) failed: ${error.message}`)
}

export async function hydrateAll(): Promise<Record<string, unknown>> {
  const { data, error } = await supabase.from('app_data').select('key, value')
  if (error || !data) return {}
  return Object.fromEntries(data.map(row => [row.key, row.value]))
}
