import { supabase } from './supabase'

const FIELDS = 'id, name, phone, address, id_file_path'

export async function searchCustomers(name) {
  const pattern = `%${name.replace(/[\\%_]/g, '\\$&')}%`
  const { data, error } = await supabase.from('customers').select(FIELDS).ilike('name', pattern).order('name').limit(5)
  if (error) throw error
  return data
}

export async function findByPhone(phone) {
  const { data, error } = await supabase.from('customers').select(FIELDS).eq('phone', phone).maybeSingle()
  if (error) throw error
  return data
}
