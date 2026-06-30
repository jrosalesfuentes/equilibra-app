import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import EmpresaDetalle from './EmpresaDetalle'

export default function EmpresaDashboard({ userId }) {
  const [empresa, setEmpresa] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function cargar() {
      const { data: rel } = await supabase
        .from('usuarios_empresa')
        .select('empresa_id')
        .eq('user_id', userId)
        .maybeSingle()

      if (rel?.empresa_id) {
        const { data: emp } = await supabase.from('empresas').select('*').eq('id', rel.empresa_id).maybeSingle()
        setEmpresa(emp)
      }
      setLoading(false)
    }
    cargar()
  }, [userId])

  if (loading) return <p className="muted">Cargando...</p>

  if (!empresa) {
    return <div className="empty-state">No se encontró ninguna empresa asociada a tu cuenta. Contacta a tu contadora.</div>
  }

  return <EmpresaDetalle empresa={empresa} />
}
