import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

// config.tabla: nombre de la tabla en supabase
// config.carpeta: subcarpeta dentro del bucket 'documentos'
// config.campos: [{ name, label, type }] - campos del formulario (sin fecha ni archivo, que van aparte)
// config.columnas: [{ name, label }] - columnas a mostrar en la tabla
export default function TablaDocumentos({ empresaId, config, soloLectura }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [form, setForm] = useState({})
  const [archivo, setArchivo] = useState(null)
  const [subiendo, setSubiendo] = useState(false)
  const [error, setError] = useState('')
  const [urlsFirmadas, setUrlsFirmadas] = useState({})

  async function cargar() {
    setLoading(true)
    const { data } = await supabase
      .from(config.tabla)
      .select('*')
      .eq('empresa_id', empresaId)
      .order('fecha', { ascending: false })
    setItems(data || [])
    setLoading(false)
  }

  useEffect(() => { cargar() }, [empresaId, config.tabla])

  async function verArchivo(item) {
    if (!item.archivo_url) return
    if (urlsFirmadas[item.id]) {
      window.open(urlsFirmadas[item.id], '_blank')
      return
    }
    const { data } = await supabase.storage.from('documentos').createSignedUrl(item.archivo_url, 3600)
    if (data?.signedUrl) {
      setUrlsFirmadas(prev => ({ ...prev, [item.id]: data.signedUrl }))
      window.open(data.signedUrl, '_blank')
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubiendo(true)

    let archivoPath = null
    if (archivo) {
      const path = `${empresaId}/${config.carpeta}/${Date.now()}_${archivo.name}`
      const { error: uploadError } = await supabase.storage.from('documentos').upload(path, archivo)
      if (uploadError) {
        setError('No se pudo subir el archivo: ' + uploadError.message)
        setSubiendo(false)
        return
      }
      archivoPath = path
    }

    const { error: insertError } = await supabase.from(config.tabla).insert({
      empresa_id: empresaId,
      ...form,
      archivo_url: archivoPath,
    })

    if (insertError) {
      setError('No se pudo guardar: ' + insertError.message)
      setSubiendo(false)
      return
    }

    setForm({})
    setArchivo(null)
    setMostrarForm(false)
    setSubiendo(false)
    cargar()
  }

  async function cambiarEstado(item, nuevoEstado) {
    await supabase.from(config.tabla).update({ estado: nuevoEstado }).eq('id', item.id)
    cargar()
  }

  async function eliminar(item) {
    if (!confirm('¿Eliminar este registro?')) return
    await supabase.from(config.tabla).delete().eq('id', item.id)
    cargar()
  }

  return (
    <div>
      <div className="section-header">
        <h3>{config.titulo}</h3>
        {!soloLectura && (
          <button className="small" onClick={() => setMostrarForm(v => !v)}>
            {mostrarForm ? 'Cancelar' : `+ Agregar ${config.singular}`}
          </button>
        )}
      </div>

      {mostrarForm && (
        <div className="card" style={{ marginBottom: 18 }}>
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              {config.campos.map(campo => (
                <div className="field" key={campo.name}>
                  <label>{campo.label}</label>
                  <input
                    type={campo.type || 'text'}
                    step={campo.type === 'number' ? '0.01' : undefined}
                    value={form[campo.name] || ''}
                    onChange={e => setForm({ ...form, [campo.name]: e.target.value })}
                  />
                </div>
              ))}
              <div className="field">
                <label>Fecha</label>
                <input type="date" value={form.fecha || ''} onChange={e => setForm({ ...form, fecha: e.target.value })} required />
              </div>
              <div className="field">
                <label>Archivo (foto o PDF)</label>
                <input type="file" accept="image/*,application/pdf" onChange={e => setArchivo(e.target.files[0])} />
              </div>
            </div>
            <button type="submit" disabled={subiendo}>{subiendo ? 'Guardando...' : 'Guardar'}</button>
          </form>
        </div>
      )}

      {loading ? (
        <p className="muted">Cargando...</p>
      ) : items.length === 0 ? (
        <div className="empty-state">Aún no hay {config.titulo.toLowerCase()} registrados.</div>
      ) : (
        <table>
          <thead>
            <tr>
              {config.columnas.map(c => <th key={c.name}>{c.label}</th>)}
              <th>Fecha</th>
              <th>Estado</th>
              <th>Archivo</th>
              {!soloLectura && <th></th>}
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                {config.columnas.map(c => <td key={c.name}>{item[c.name] ?? '—'}</td>)}
                <td>{item.fecha}</td>
                <td>
                  {soloLectura ? (
                    <span className={`badge ${item.estado}`}>{item.estado}</span>
                  ) : (
                    <select value={item.estado} onChange={e => cambiarEstado(item, e.target.value)}>
                      <option value="pendiente">pendiente</option>
                      <option value="revisado">revisado</option>
                      <option value="rechazado">rechazado</option>
                    </select>
                  )}
                </td>
                <td>
                  {item.archivo_url ? (
                    <button className="secondary small" onClick={() => verArchivo(item)}>Ver</button>
                  ) : '—'}
                </td>
                {!soloLectura && (
                  <td><button className="danger small" onClick={() => eliminar(item)}>Eliminar</button></td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
