import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function TrabajadorView({ userId }) {
  const [trabajador, setTrabajador] = useState(null)
  const [asistencias, setAsistencias] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function cargar() {
      const { data: trab } = await supabase.from('trabajadores').select('*').eq('user_id', userId).maybeSingle()
      setTrabajador(trab)
      if (trab) {
        const { data: asis } = await supabase
          .from('asistencias')
          .select('*')
          .eq('trabajador_id', trab.id)
          .order('fecha_inicio', { ascending: false })
        setAsistencias(asis || [])
      }
      setLoading(false)
    }
    cargar()
  }, [userId])

  if (loading) return <p className="muted">Cargando...</p>

  if (!trabajador) {
    return <div className="empty-state">No se encontró tu ficha. Contacta a tu empleador.</div>
  }

  return (
    <div>
      <h2>Mi perfil</h2>
      <div className="card" style={{ marginTop: 14, marginBottom: 24 }}>
        <div className="grid-2">
          <p className="muted">Nombre: {trabajador.nombre_completo}</p>
          <p className="muted">RUT: {trabajador.rut}</p>
          <p className="muted">Correo: {trabajador.correo || '—'}</p>
          <p className="muted">Teléfono: {trabajador.telefono || '—'}</p>
          <p className="muted">Dirección: {trabajador.direccion || '—'}</p>
          <p className="muted">Estado civil: {trabajador.estado_civil || '—'}</p>
          <p className="muted">Fecha nacimiento: {trabajador.fecha_nacimiento || '—'}</p>
          <p className="muted">AFP: {trabajador.afp || '—'}</p>
          <p className="muted">Previsión salud: {trabajador.prevision_salud || '—'}</p>
        </div>
      </div>

      <h3>Mis asistencias</h3>
      {asistencias.length === 0 ? (
        <div className="empty-state">No tienes registros de asistencia.</div>
      ) : (
        <table>
          <thead><tr><th>Tipo</th><th>Inicio</th><th>Fin</th><th>Observación</th></tr></thead>
          <tbody>
            {asistencias.map(a => (
              <tr key={a.id}>
                <td>{a.tipo}</td>
                <td>{a.fecha_inicio}</td>
                <td>{a.fecha_fin || '—'}</td>
                <td>{a.observacion || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
