import React from 'react'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './pages/Login'
import SignupInvite from './pages/SignupInvite'
import ContadoraDashboard from './pages/ContadoraDashboard'
import EmpresaDashboard from './pages/EmpresaDashboard'
import TrabajadorView from './pages/TrabajadorView'

function AppInner() {
  const { session, perfil, loading, cerrarSesion } = useAuth()
  const params = new URLSearchParams(window.location.search)
  const inviteToken = params.get('invite')

  if (inviteToken) {
    return <SignupInvite token={inviteToken} />
  }

  if (loading) {
    return <div className="auth-wrap"><p className="muted">Cargando...</p></div>
  }

  if (!session) {
    return <Login />
  }

  if (!perfil) {
    return (
      <div className="auth-wrap">
        <div className="card auth-card">
          <h2>Cuenta sin rol asignado</h2>
          <p className="muted">Tu cuenta no tiene un rol asignado en el sistema. Contacta a tu contadora.</p>
          <button className="secondary" style={{ marginTop: 12 }} onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <div className="topbar">
        <div className="brand">
          <img src="/icons/icon-192.png" alt="EQUILIBRA" className="brand-logo" />
          EQUILIBRA
        </div>
        <div className="user-info">
          <span>{perfil.email} · {etiquetaRol(perfil.rol)}</span>
          <button className="secondary small" onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </div>
      <div className="main">
        {perfil.rol === 'contadora' && <ContadoraDashboard />}
        {perfil.rol === 'empresa_admin' && <EmpresaDashboard userId={session.user.id} />}
        {perfil.rol === 'trabajador' && <TrabajadorView userId={session.user.id} />}
      </div>
    </div>
  )
}

function etiquetaRol(rol) {
  if (rol === 'contadora') return 'Contadora'
  if (rol === 'empresa_admin') return 'Administrador de empresa'
  if (rol === 'trabajador') return 'Trabajador'
  return rol
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  )
}
