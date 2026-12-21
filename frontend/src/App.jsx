import React, { useEffect, useState } from 'react'

const API = import.meta.env.VITE_API_URL || 'http://localhost/upg_fis/backend/api.php'
const useApi = (resource) => {
  const [data, setData] = useState([])
  const reload = () => fetch(`${API}?${resource}`, { headers: { 'Accept': 'application/json' } })
    .then(r => r.json()).then(j => setData(j.data || [])).catch(() => setData([]))
  useEffect(() => { reload() }, [resource])
  return [data, reload]
}

function Login({ onLogin }) {
  const [codigo, setCodigo] = useState('MG-2026-014')
  const [clave, setClave] = useState('1234')
  const entrar = async () => {
    const r = await fetch(API + '?login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({codigo, clave}) })
    const j = await r.json()
    if (j.data) onLogin(j.data)
    else alert(j.error || 'No se pudo ingresar')
  }
  return <div className="login"><h1>Campus Virtual</h1><p>Ingrese con su código de maestrando.</p>
    <label>Código</label><input value={codigo} onChange={e=>setCodigo(e.target.value)} />
    <label>Contraseña</label><input type="password" value={clave} onChange={e=>setClave(e.target.value)} />
    <button onClick={entrar}>Iniciar sesión</button></div>
}

function Panel({ sesion, cursos }) {
  return <><h1>Panel del maestrando</h1>
    <div className="cards"><div className="card"><div className="k">Asignaturas</div><div className="v">{cursos.length}</div></div>
    <div className="card"><div className="k">Créditos</div><div className="v">{cursos.reduce((s,c)=>s+(+c.creditos||0),0)}</div></div></div>
    <h2>Asignaturas matriculadas · Ciclo II</h2>
    <table><thead><tr><th>Código</th><th>Asignatura</th><th>Modalidad</th><th>Créditos</th></tr></thead>
    <tbody>{cursos.map(c=><tr key={c.id}><td>{c.curso_codigo}</td><td>{c.curso}</td><td>{c.modalidad}</td><td>{c.creditos}</td></tr>)}</tbody></table></>
}

export default function App() {
  const [sesion, setSesion] = useState(null)
  const [cursos] = useApi('matricula')
  return <div className="app">
    <header><div className="brand">UNCP · Escuela de Posgrado · FIS<small>Prototipo UPG-FIS</small></div>
      {sesion && <div className="user">{sesion.nombre} · {sesion.rol} <button onClick={()=>setSesion(null)}>Salir</button></div>}</header>
    <main>{!sesion ? <Login onLogin={setSesion}/> : <Panel sesion={sesion} cursos={cursos}/>}</main>
  </div>
}
