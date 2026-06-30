import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import EmpresaDetalle from './EmpresaDetalle'

export default function ContadoraDashboard() {
  const [empresas, setEmpresas] = useState([])
  const [loading, setLoading] = useState(true)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [form, setForm] = useState({ razon_social: '', rut_empresa: '', giro: '', direccion: '' })
  const [error, setError] = useState('')
  const [empresaSeleccionada, setEmpresaSeleccionada] = useState(null)
  const [linkInvitacion, setLinkInvitacion] = useState(null)

  async function cargar() {
    setLoading(true)
    const { data } = await supabase.from('empresas').select('*').order('razon_social')
    setEmpresas(data || [])
    setLoading(false)
  }

  useEffect(() => { cargar() }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const { data, error } = await supabase.from('empresas').insert(form).select().single()
    if (error) { setError('No se pudo crear: ' + error.message); return }
    setForm({ razon_social: '', rut_empresa: '', giro: '', direccion: '' })
    setMostrarForm(false)
    await cargar()
    await generarInvitacionAdmin(data)
  }

  async function generarInvitacionAdmin(empresa) {
    const { data, error } = await supabase.from('invitaciones').insert({
      tipo: 'empresa_admin',
      empresa_id: empresa.id,
    }).select().single()
    if (error) { alert('No se pudo generar la invitación: ' + error.message); return }
    const url = `${window.location.origin}/?invite=${data.token}`
    setLinkInvitacion({ url, empresa: empresa.razon_social })
  }

  if (empresaSeleccionada) {
    return <EmpresaDetalle empresa={empresaSeleccionada} onVolver={() => setEmpresaSeleccionada(null)} />
  }

  return (
    <div>
      <div className="section-header">
        <h2>Empresas</h2>
        <button onClick={() => setMostrarForm(v => !v)}>{mostrarForm ? 'Cancelar' : '+ Nueva empresa'}</button>
      </div>

      {linkInvitacion && (
        <div className="success-msg">
          Empresa <strong>{linkInvitacion.empresa}</strong> creada. Envía este link a su administrador para que cree su cuenta:
          <div className="link-box">{linkInvitacion.url}</div>
          <button className="small secondary" onClick={() => navigator.clipboard.writeText(linkInvitacion.url)}>Copiar link</button>
          {' '}
          <button className="small secondary" onClick={() => setLinkInvitacion(null)}>Cerrar</button>
        </div>
      )}

      {mostrarForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="field">
                <label>Razón social</label>
                <input value={form.razon_social} onChange={e => setForm({ ...form, razon_social: e.target.value })} required />
              </div>
              <div className="field">
                <label>RUT empresa</label>
                <input value={form.rut_empresa} onChange={e => setForm({ ...form, rut_empresa: e.target.value })} required />
              </div>
              <div className="field">
                <label>Giro</label>
                <input value={form.giro} onChange={e => setForm({ ...form, giro: e.target.value })} />
              </div>
              <div className="field">
                <label>Dirección</label>
                <input value={form.direccion} onChange={e => setForm({ ...form, direccion: e.target.value })} />
              </div>
            </div>
            <button type="submit">Crear empresa</button>
          </form>
        </div>
      )}

      {loading ? (
        <p className="muted">Cargando...</p>
      ) : empresas.length === 0 ? (
        <div className="empty-state">Aún no has agregado empresas.</div>
      ) : (
        <div className="company-list">
          {empresas.map(emp => (
            <div className="company-item" key={emp.id} onClick={() => setEmpresaSeleccionada(emp)}>
              <div>
                <strong>{emp.razon_social}</strong>
                <p className="muted" style={{ margin: '2px 0 0' }}>RUT: {emp.rut_empresa}</p>
              </div>
              <button className="secondary small" onClick={(e) => { e.stopPropagation(); generarInvitacionAdmin(emp) }}>
                Reenviar invitación admin
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
