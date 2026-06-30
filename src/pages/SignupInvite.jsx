import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function SignupInvite({ token }) {
  const [invitacion, setInvitacion] = useState(null)
  const [empresaNombre, setEmpresaNombre] = useState('')
  const [trabajadorNombre, setTrabajadorNombre] = useState('')
  const [estado, setEstado] = useState('cargando') // cargando | valido | invalido | usado | creando | listo
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    async function cargar() {
      const { data: inv } = await supabase
        .from('invitaciones')
        .select('*')
        .eq('token', token)
        .maybeSingle()

      if (!inv) { setEstado('invalido'); return }
      if (inv.usado) { setEstado('usado'); return }

      setInvitacion(inv)

      if (inv.empresa_id) {
        const { data: emp } = await supabase.from('empresas').select('razon_social').eq('id', inv.empresa_id).maybeSingle()
        setEmpresaNombre(emp?.razon_social || '')
      }
      if (inv.trabajador_id) {
        const { data: trab } = await supabase.from('trabajadores').select('nombre_completo, correo').eq('id', inv.trabajador_id).maybeSingle()
        setTrabajadorNombre(trab?.nombre_completo || '')
        if (trab?.correo) setEmail(trab.correo)
      }
      if (inv.email_destino) setEmail(inv.email_destino)

      setEstado('valido')
    }
    cargar()
  }, [token])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setEstado('creando')

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({ email, password })
    if (signUpError) {
      setError(signUpError.message === 'User already registered'
        ? 'Ya existe una cuenta con este correo. Intenta iniciar sesión.'
        : 'No se pudo crear la cuenta: ' + signUpError.message)
      setEstado('valido')
      return
    }

    const userId = signUpData.user?.id
    if (!userId) {
      setError('No se pudo completar el registro. Si tu proyecto requiere confirmación por correo, revisa tu bandeja de entrada e inicia sesión luego.')
      setEstado('valido')
      return
    }

    const rolFinal = invitacion.tipo === 'empresa_admin' ? 'empresa_admin' : 'trabajador'

    await supabase.from('perfiles').insert({ id: userId, email, rol: rolFinal })

    if (invitacion.tipo === 'empresa_admin') {
      await supabase.from('usuarios_empresa').insert({ empresa_id: invitacion.empresa_id, user_id: userId })
    } else {
      await supabase.from('trabajadores').update({ user_id: userId }).eq('id', invitacion.trabajador_id)
    }

    await supabase.from('invitaciones').update({ usado: true }).eq('id', invitacion.id)

    setEstado('listo')
  }

  if (estado === 'cargando') {
    return <div className="auth-wrap"><p className="muted">Cargando invitación...</p></div>
  }

  if (estado === 'invalido') {
    return (
      <div className="auth-wrap">
        <div className="card auth-card">
          <h2>Link no válido</h2>
          <p className="muted">Este link de invitación no existe. Pide a la persona que te invitó que genere uno nuevo.</p>
        </div>
      </div>
    )
  }

  if (estado === 'usado') {
    return (
      <div className="auth-wrap">
        <div className="card auth-card">
          <h2>Invitación ya utilizada</h2>
          <p className="muted">Esta invitación ya fue usada para crear una cuenta. Si ya tienes cuenta, ve a iniciar sesión.</p>
          <button className="secondary" style={{ marginTop: 12 }} onClick={() => window.location.href = '/'}>Ir a inicio de sesión</button>
        </div>
      </div>
    )
  }

  if (estado === 'listo') {
    return (
      <div className="auth-wrap">
        <div className="card auth-card">
          <h2>Cuenta creada</h2>
          <p className="muted">Tu cuenta quedó vinculada correctamente. Ya puedes ingresar.</p>
          <button style={{ marginTop: 12, width: '100%' }} onClick={() => window.location.href = '/'}>Ir a iniciar sesión</button>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <h2>Crear cuenta</h2>
        <p className="muted" style={{ marginBottom: 16 }}>
          {invitacion?.tipo === 'empresa_admin'
            ? <>Estás creando una cuenta de administración para <strong>{empresaNombre}</strong>.</>
            : <>Estás creando tu cuenta como trabajador{trabajadorNombre ? <> (<strong>{trabajadorNombre}</strong>)</> : ''}.</>}
        </p>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Correo</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label>Contraseña</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
          </div>
          <button type="submit" disabled={estado === 'creando'} style={{ width: '100%' }}>
            {estado === 'creando' ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>
      </div>
    </div>
  )
}
