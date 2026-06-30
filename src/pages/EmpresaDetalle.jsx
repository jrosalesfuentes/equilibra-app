import React, { useState } from 'react'
import TablaDocumentos from '../components/TablaDocumentos'
import Trabajadores from '../components/Trabajadores'

const CONFIG_INGRESOS = {
  tabla: 'facturas_venta',
  carpeta: 'ingresos',
  titulo: 'Ingresos (facturas de venta)',
  singular: 'ingreso',
  campos: [
    { name: 'numero_factura', label: 'N° factura' },
    { name: 'cliente', label: 'Cliente' },
    { name: 'monto_neto', label: 'Monto neto', type: 'number' },
    { name: 'iva', label: 'IVA', type: 'number' },
  ],
  columnas: [
    { name: 'numero_factura', label: 'N° factura' },
    { name: 'cliente', label: 'Cliente' },
    { name: 'monto_neto', label: 'Neto' },
    { name: 'iva', label: 'IVA' },
  ],
}

const CONFIG_GASTOS = {
  tabla: 'facturas_compra',
  carpeta: 'gastos',
  titulo: 'Facturas de compra',
  singular: 'factura de compra',
  campos: [
    { name: 'numero_factura', label: 'N° factura' },
    { name: 'proveedor', label: 'Proveedor' },
    { name: 'monto_neto', label: 'Monto neto', type: 'number' },
    { name: 'iva', label: 'IVA', type: 'number' },
  ],
  columnas: [
    { name: 'numero_factura', label: 'N° factura' },
    { name: 'proveedor', label: 'Proveedor' },
    { name: 'monto_neto', label: 'Neto' },
    { name: 'iva', label: 'IVA' },
  ],
}

const CONFIG_BOLETAS = {
  tabla: 'boletas_gasto',
  carpeta: 'boletas',
  titulo: 'Boletas de gastos',
  singular: 'boleta',
  campos: [
    { name: 'descripcion', label: 'Descripción' },
    { name: 'proveedor', label: 'Proveedor/lugar' },
    { name: 'monto', label: 'Monto', type: 'number' },
  ],
  columnas: [
    { name: 'descripcion', label: 'Descripción' },
    { name: 'proveedor', label: 'Proveedor' },
    { name: 'monto', label: 'Monto' },
  ],
}

const TABS = [
  { id: 'ingresos', label: 'Ingresos' },
  { id: 'gastos', label: 'Gastos' },
  { id: 'boletas', label: 'Boletas' },
  { id: 'trabajadores', label: 'Trabajadores' },
]

export default function EmpresaDetalle({ empresa, onVolver }) {
  const [tab, setTab] = useState('ingresos')

  return (
    <div>
      {onVolver && (
        <button className="secondary small" onClick={onVolver} style={{ marginBottom: 16 }}>← Volver a empresas</button>
      )}
      <h2>{empresa.razon_social}</h2>
      <p className="muted" style={{ marginBottom: 20 }}>RUT: {empresa.rut_empresa}</p>

      <div className="tabs">
        {TABS.map(t => (
          <div key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </div>
        ))}
      </div>

      {tab === 'ingresos' && <TablaDocumentos empresaId={empresa.id} config={CONFIG_INGRESOS} />}
      {tab === 'gastos' && <TablaDocumentos empresaId={empresa.id} config={CONFIG_GASTOS} />}
      {tab === 'boletas' && <TablaDocumentos empresaId={empresa.id} config={CONFIG_BOLETAS} />}
      {tab === 'trabajadores' && <Trabajadores empresaId={empresa.id} />}
    </div>
  )
}
