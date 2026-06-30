import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

const CAMPOS_TRABAJADOR = [
  { name: 'nombre_completo', label: 'Nombre completo' },
  { name: 'rut', label: 'RUT' },
  { name: 'direccion', label: 'Dirección' },
  { name: 'telefono', label: 'Teléfono' },
  { name: 'correo', label: 'Correo' },
  { name: 'estado_civil', label: 'Estado civil' },
  { name: 'fecha_nacimiento', label: 'Fecha de nacimiento', type: 'date' },
  { name: 'afp', label: 'AFP' },
  { name: 'prevision_salud', label: 'Previsión de salud' },
]

export default function Trabajadores({ empresaId }) {
  const [trabajadores, setTrabajadores] = useState([])
  const [loading, setLoading] = useState(true)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [form, setForm] = useState({})
  const [error, setError] = useState('')
  const [seleccionado, setSeleccionado] = useState(null)
  const [linkInvitacion, setLinkInvitacion] = useState(null)

  async function cargar() {
    setLoading(true)
    const { data } = await supabase.from('trabajadores').select('*').eq('empresa_id', empresaId).order('nombre_completo')
    setTrabajadores(data || [])
    setLoading(false)
  }

  useEffect(() => { cargar() }, [empresaId])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const { error } = await supabase.from('trabajadores').insert({ empresa_id: empresaId, ...form })
    if (error) { setError('No se pudo guardar: ' + error.message); return }
    setForm({})
    setMostrarForm(false)
    cargar()
  }

  async function generarInvitacion(trabajador) {
    const { data, error } = await supabase.from('invitaciones').insert({
      tipo: 'trabajador',
      trabajador_id: trabajador.id,
      empresa_id: empresaId,
    }).select().single()
    if (error) { alert('No se pudo generar la invitación: ' + error.message); return }
    const url = `${window.location.origin}/?invite=${data.token}`
    setLinkInvitacion(url)
  }

  if (seleccionado) {
    return (
      <DetalleTrabajador
        trabajador={seleccionado}
        onVolver={() => { setSeleccionado(null); cargar() }}
        onGenerarInvitacion={generarInvitacion}
      />
    )
  }

  return (
    <div>
      <div className="section-header">
        <h3>Trabajadores</h3>
        <button className="small" onClick={() => setMostrarForm(v => !v)}>
          {mostrarForm ? 'Cancelar' : '+ Agregar trabajador'}
        </button>
      </div>

      {linkInvitacion && (
        <div className="success-msg">
          Link de invitación generado. Envíaselo al trabajador:
          <div className="link-box">{linkInvitacion}</div>
          <button className="small secondary" onClick={() => { navigator.clipboard.writeText(linkInvitacion); }}>Copiar link</button>
          {' '}
          <button className="small secondary" onClick={() => setLinkInvitacion(null)}>Cerrar</button>
        </div>
      )}

      {mostrarForm && (
        <div className="card" style={{ marginBottom: 18 }}>
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              {CAMPOS_TRABAJADOR.map(campo => (
                <div className="field" key={campo.name}>
                  <label>{campo.label}</label>
                  <input
                    type={campo.type || 'text'}
                    value={form[campo.name] || ''}
                    onChange={e => setForm({ ...form, [campo.name]: e.target.value })}
                    required={campo.name === 'nombre_completo' || campo.name === 'rut'}
                  />
                </div>
              ))}
            </div>
            <button type="submit">Guardar trabajador</button>
          </form>
        </div>
      )}

      {loading ? (
        <p className="muted">Cargando...</p>
      ) : trabajadores.length === 0 ? (
        <div className="empty-state">Aún no hay trabajadores registrados.</div>
      ) : (
        <table>
          <thead>
            <tr><th>Nombre</th><th>RUT</th><th>Correo</th><th>Cuenta</th><th></th></tr>
          </thead>
          <tbody>
            {trabajadores.map(t => (
              <tr key={t.id}>
                <td>{t.nombre_completo}</td>
                <td>{t.rut}</td>
                <td>{t.correo || '—'}</td>
                <td>{t.user_id ? <span className="badge revisado">activa</span> : <span className="badge pendiente">sin cuenta</span>}</td>
                <td><button className="secondary small" onClick={() => setSeleccionado(t)}>Ver perfil</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

function DetalleTrabajador({ trabajador, onVolver, onGenerarInvitacion }) {
  const [asistencias, setAsistencias] = useState([])
  const [mostrarForm, setMostrarForm] = useState(false)
  const [form, setForm] = useState({ tipo: 'ausencia', fecha_inicio: '', fecha_fin: '', observacion: '' })
  const [loading, setLoading] = useState(true)

  async function cargar() {
    setLoading(true)
    const { data } = await supabase.from('asistencias').select('*').eq('trabajador_id', trabajador.id).order('fecha_inicio', { ascending: false })
    setAsistencias(data || [])
    setLoading(false)
  }

  useEffect(() => { cargar() }, [trabajador.id])

  async function handleSubmit(e) {
    e.preventDefault()
    await supabase.from('asistencias').insert({ trabajador_id: trabajador.id, ...form })
    setForm({ tipo: 'ausencia', fecha_inicio: '', fecha_fin: '', observacion: '' })
    setMostrarForm(false)
    cargar()
  }

  async function eliminarAsistencia(id) {
    if (!confirm('¿Eliminar este registro?')) return
    await supabase.from('asistencias').delete().eq('id', id)
    cargar()
  }

  return (
    <div>
      <button className="secondary small" onClick={onVolver} style={{ marginBottom: 16 }}>← Volver a trabajadores</button>

      <div className="card" style={{ marginBottom: 20 }}>
        <h3>{trabajador.nombre_completo}</h3>
        <div className="grid-2" style={{ marginTop: 12 }}>
          <p className="muted">RUT: {trabajador.rut}</p>
          <p className="muted">Correo: {trabajador.correo || '—'}</p>
          <p className="muted">Teléfono: {trabajador.telefono || '—'}</p>
          <p className="muted">Dirección: {trabajador.direccion || '—'}</p>
          <p className="muted">Estado civil: {trabajador.estado_civil || '—'}</p>
          <p className="muted">Fecha nacimiento: {trabajador.fecha_nacimiento || '—'}</p>
          <p className="muted">AFP: {trabajador.afp || '—'}</p>
          <p className="muted">Previsión salud: {trabajador.prevision_salud || '—'}</p>
        </div>
        {!trabajador.user_id && (
          <button className="small" style={{ marginTop: 14 }} onClick={() => onGenerarInvitacion(trabajador)}>
            Generar link de acceso para el trabajador
          </button>
        )}
      </div>

      <div className="section-header">
        <h3>Asistencias</h3>
        <button className="small" onClick={() => setMostrarForm(v => !v)}>
          {mostrarForm ? 'Cancelar' : '+ Registrar'}
        </button>
      </div>

      {mostrarForm && (
        <div className="card" style={{ marginBottom: 18 }}>
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="field">
                <label>Tipo</label>
                <select value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })}>
                  <option value="ausencia">Ausencia</option>
                  <option value="atraso">Atraso</option>
                  <option value="vacaciones">Vacaciones</option>
                </select>
              </div>
              <div className="field">
                <label>Fecha inicio</label>
                <input type="date" value={form.fecha_inicio} onChange={e => setForm({ ...form, fecha_inicio: e.target.value })} required />
              </div>
              <div className="field">
                <label>Fecha fin (opcional)</label>
                <input type="date" value={form.fecha_fin} onChange={e => setForm({ ...form, fecha_fin: e.target.value })} />
              </div>
              <div className="field">
                <label>Observación</label>
                <input type="text" value={form.observacion} onChange={e => setForm({ ...form, observacion: e.target.value })} />
              </div>
            </div>
            <button type="submit">Guardar</button>
          </form>
        </div>
      )}

      {loading ? (
        <p className="muted">Cargando...</p>
      ) : asistencias.length === 0 ? (
        <div className="empty-state">Sin registros de asistencia.</div>
      ) : (
        <table>
          <thead><tr><th>Tipo</th><th>Inicio</th><th>Fin</th><th>Observación</th><th></th></tr></thead>
          <tbody>
            {asistencias.map(a => (
              <tr key={a.id}>
                <td>{a.tipo}</td>
                <td>{a.fecha_inicio}</td>
                <td>{a.fecha_fin || '—'}</td>
                <td>{a.observacion || '—'}</td>
                <td><button className="danger small" onClick={() => eliminarAsistencia(a.id)}>Eliminar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
