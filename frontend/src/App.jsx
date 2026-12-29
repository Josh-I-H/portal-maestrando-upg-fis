import React, { useEffect, useState } from 'react'
import logo from '../assets/logo-fis.png'

const API = import.meta.env.VITE_API_URL || 'http://localhost/upg_fis/backend/api.php'

const META = {
  A201: { pre: 'A101, A102', horas: '45 / 48 h', falta: '6.2 %' },
  A202: { pre: 'A104', horas: '44 / 48 h', falta: '8.3 %' },
  A203: { pre: 'A102', horas: '42 / 48 h', falta: '12.5 %' },
  A204: { pre: 'Ninguno', horas: '32 / 32 h', falta: '0.0 %' },
  A205: { pre: 'Ninguno', horas: '30 / 32 h', falta: '6.2 %' }
}

const Icon = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={size > 20 ? 1.7 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

const NAV = [
  ['inicio', 'Inicio', 'M3 11l9-8 9 8M5 10v10h14V10'],
  ['horario', 'Horario de clases', 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4'],
  ['pagos', 'Pagos', 'M3 7h18v12H3zM3 11h18'],
  ['academica', 'Info. académica', 'M4 5l8-3 8 3-8 3zM6 10v5c3 2 9 2 12 0v-5'],
  ['tesis', 'Tesis y grado', 'M7 3h10v18H7zM10 8h4M10 12h4'],
  ['tramites', 'Trámites', 'M6 3h9l3 3v15H6zM9 11h6']
]

const DIRECT = [
  ['av_cursos', 'Aula virtual', 'M4 5l8-3 8 3-8 3zM6 10v5c3 2 9 2 12 0v-5'],
  ['notas', 'Notas', 'M5 4h14v16H5z'],
  ['horario', 'Horario', 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4'],
  ['plan', 'Plan de estudios', 'M7 3h10v18H7z'],
  ['pagos', 'Pagos', 'M3 7h18v12H3zM3 11h18']
]

function LoginHeader() {
  return (
    <header className="hd login-hd">
      <div className="br">
        <img src={logo} alt="Logo FIS" />
        <div><b>UNCP · ESCUELA DE POSGRADO</b><span>Facultad de Ingeniería de Sistemas</span></div>
      </div>
      <nav className="login-links" aria-label="Enlaces">
        <a href="#tramites" onClick={e => e.preventDefault()}>Seguimiento de trámites</a>
        <a href="#registro" onClick={e => e.preventDefault()}>Registro de usuario externo</a>
        <a href="#recuperar" onClick={e => e.preventDefault()}>Recuperar contraseña</a>
        <a href="#manual" onClick={e => e.preventDefault()}>Manual del maestrando</a>
      </nav>
    </header>
  )
}

function Login({ onLogin }) {
  const [codigo, setCodigo] = useState('MG-2026-014')
  const [clave, setClave] = useState('1234')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const entrar = async (e) => {
    if (e) e.preventDefault()
    setLoading(true); setError('')
    try {
      const r = await fetch(API + '?login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo, clave })
      })
      const j = await r.json()
      if (j.data) { onLogin(j.data) }
      else { const msg = j.error || 'No se pudo ingresar'; setError(msg); alert(msg) }
    } catch (err) {
      const msg = 'No se pudo conectar con la API PHP/MySQL'
      setError(msg); alert(msg)
    } finally { setLoading(false) }
  }

  return (
    <div className="login-page">
      <LoginHeader />
      <main className="login-main">
        <div className="pn login-card">
          <div className="login-grid">
            <div className="login-left">
              <img src={logo} alt="Logo FIS" className="login-logo" />
              <div className="login-uni">
                <b>UNIVERSIDAD NACIONAL<br />DEL CENTRO DEL PERÚ</b>
                <p>Escuela de Posgrado · Facultad de Ingeniería de Sistemas</p>
              </div>
            </div>
            <form className="login-right" onSubmit={entrar}>
              <h1>Bienvenido al Campus Virtual</h1>
              <p className="mu login-sub">Ingrese con su código de maestrando.</p>
              <label className="lb" htmlFor="codigo">Código de maestrando</label>
              <input id="codigo" className="inp login-inp" value={codigo} onChange={e => setCodigo(e.target.value)} />
              <label className="lb" htmlFor="clave">Contraseña</label>
              <input id="clave" type="password" className="inp" value={clave} onChange={e => setClave(e.target.value)} />
              {error && <p className="login-error">{error}</p>}
              <button className="bp login-btn" type="submit" disabled={loading}>{loading ? 'Ingresando…' : 'Iniciar sesión'}</button>
              <p className="login-forgot"><a href="#recuperar" onClick={e => e.preventDefault()}>¿Olvidó su contraseña?</a></p>
            </form>
          </div>
          <div className="login-campus">
            <h2>Campus Virtual</h2>
            <div className="login-tiles">
              <a href="#intranet" onClick={e => e.preventDefault()} className="tile">
                <span className="tile-ico"><Icon d="M3 5h18v12H3zM8 21h8M12 17v4" size={44} /></span>
                Intranet<small>Notas, horario, pagos y plan de estudios</small>
              </a>
              <a href="#matricula" onClick={e => e.preventDefault()} className="tile">
                <span className="tile-ico"><Icon d="M4 5h16v15H4zM8 12l3 3 5-6" size={44} /></span>
                Matrícula<small>Pago, selección de asignaturas y ficha</small>
              </a>
              <a href="#aula" onClick={e => e.preventDefault()} className="tile">
                <span className="tile-ico"><Icon d="M4 5l8-3 8 3-8 3zM6 10v5c3 2 9 2 12 0v-5" size={44} /></span>
                Aula virtual<small>Cursos, tareas, foros y videoconferencia</small>
              </a>
            </div>
          </div>
        </div>
        <p className="login-copy">© 2026 Universidad Nacional del Centro del Perú · Escuela de Posgrado</p>
      </main>
    </div>
  )
}

function Panel({ sesion, onSalir }) {
  const [route, setRoute] = useState('inicio')
  const [matriculas, setMatriculas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const url = `${API}?matricula&codigo=${encodeURIComponent(sesion.codigo)}`
    fetch(url, { headers: { Accept: 'application/json' } })
      .then(r => r.json())
      .then(j => { setMatriculas(Array.isArray(j.data) ? j.data : []); setError('') })
      .catch(() => { setMatriculas([]); setError('No se pudo consultar la matrícula en la API') })
      .finally(() => setCargando(false))
  }, [sesion.codigo])

  const totalCred = matriculas.reduce((s, m) => s + (+m.creditos || 0), 0)
  const activa = NAV.find(n => n[0] === route)
  const condicion = sesion.estado === 'Activo' ? 'Regular' : (sesion.estado || 'Regular')
  const abrirDemo = (r) => {
    window.location.href = './index.html?u=' + encodeURIComponent(sesion.codigo) + '&r=' + encodeURIComponent(r)
  }
  const irA = (r) => {
    if (r === 'inicio') setRoute('inicio')
    else abrirDemo(r === 'academica' ? 'notas' : r)
  }

  return (
    <div className="app-shell">
      <header className="hd">
        <div className="br">
          <img src={logo} alt="Logo FIS" />
          <div>
            <b>UNIVERSIDAD NACIONAL DEL CENTRO DEL PERÚ</b>
            <span>Escuela de Posgrado · Facultad de Ingeniería de Sistemas · Portal del Maestrando</span>
          </div>
        </div>
        <div className="us">
          {sesion.nombre}
          <span>Código {sesion.codigo} · Ciclo II · 2026-2</span>
        </div>
      </header>
      <div className="bd">
        <nav className="sb" aria-label="Menú principal">
          {NAV.map(([r, label, p]) => (
            <a key={r} href={`#${r}`} className={`ni ${route === r ? 'on' : ''}`}
              onClick={e => { e.preventDefault(); irA(r) }}>
              <Icon d={p} />{label}
            </a>
          ))}
          <div className="side-extra">
            <a href="#modulos" className="ni" onClick={e => { e.preventDefault(); abrirDemo('modulos') }}>
              <Icon d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />Portal de módulos
            </a>
            <a href="#aula" className="ni" onClick={e => { e.preventDefault(); abrirDemo('av_cursos') }}>
              <Icon d="M4 5l8-3 8 3-8 3zM6 10v5c3 2 9 2 12 0v-5" />Aula virtual
            </a>
            <a href="#matricula" className="ni" onClick={e => { e.preventDefault(); abrirDemo('matricula') }}>
              <Icon d="M3 7h18v12H3zM3 11h18" />Matrícula
            </a>
            <a href="#salir" className="ni" onClick={e => { e.preventDefault(); onSalir() }}>
              <Icon d="M15 12H4M9 7l-5 5 5 5M14 4h6v16h-6" />Cerrar sesión
            </a>
          </div>
        </nav>
        <main className="mn">
          {route === 'inicio' ? (
            <>
              <div><p className="bc">Inicio / Inicio</p><h1>Panel del maestrando</h1></div>
              <div className="pn">
                <div className="ph">Datos del maestrando</div>
                <div className="dl grid3">
                  <div><span>Maestrando</span><b>{sesion.nombre}</b></div>
                  <div><span>Código</span><b>{sesion.codigo}</b></div>
                  <div><span>Programa</span><b>Maestría en Inteligencia Artificial</b></div>
                  <div><span>Ciclo actual</span><b>II</b></div>
                  <div><span>Condición</span><b>{condicion}</b></div>
                  <div><span>Periodo académico</span><b>2026-2</b></div>
                </div>
              </div>
              <div className="pn sm">
                <div><span className="mu">Asignaturas del ciclo II</span><div className="k">{cargando ? '—' : matriculas.length}</div></div>
                <div><span className="mu">Créditos del ciclo II</span><div className="k">{cargando ? '—' : totalCred}</div></div>
                <div><span className="mu">Créditos aprobados</span><div className="k">15</div></div>
                <div><span className="mu">Promedio ponderado acumulado</span><div className="k">16.0</div></div>
              </div>
              <div className="cols-main">
                <div className="col-left">
                  <div className="pn">
                    <div className="ph">Asignaturas matriculadas · Ciclo II · 2026-2</div>
                    <div className="pb">
                      {error && <p className="api-error">{error}</p>}
                      <table>
                        <thead>
                          <tr>
                            <th>Código</th><th>Asignatura</th><th>Modalidad</th><th className="r">Créd.</th>
                            <th>Prerrequisito</th><th className="r">Horas asistidas</th><th className="r">% faltas</th><th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {matriculas.map(m => {
                            const meta = META[m.curso_codigo] || { pre: '—', horas: '—', falta: '—' }
                            return (
                              <tr key={m.id || m.curso_codigo}>
                                <td>{m.curso_codigo}</td>
                                <td>{m.curso}</td>
                                <td>{m.modalidad}</td>
                                <td className="r">{m.creditos}</td>
                                <td>{meta.pre}</td>
                                <td className="r">{meta.horas}</td>
                                <td className="r">{meta.falta}</td>
                                <td className="r"><button className="bt" onClick={() => abrirDemo('av_resumen')}>Ingresar</button></td>
                              </tr>
                            )
                          })}
                          {!cargando && matriculas.length === 0 && (
                            <tr><td colSpan="8" className="mu">Sin asignaturas registradas para este usuario.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="pn">
                    <div className="ph">Accesos directos</div>
                    <div className="tl">
                      {DIRECT.map(([r, label, p]) => (
                        <a key={label} href={`#${r}`} onClick={e => { e.preventDefault(); abrirDemo(r) }}>
                          <Icon d={p} size={22} />{label}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="col-right">
                  <div className="pn">
                    <div className="ph">Próximas sesiones</div>
                    <div className="pb">
                      <table>
                        <tbody>
                          <tr><td>Jue 18:00 – 22:00</td><td>Ética y Regulación de la IA<br /><span className="mu">A204 · Virtual</span></td></tr>
                          <tr><td>Sáb 8:00 – 11:00</td><td>Machine Learning I<br /><span className="mu">A201 · Presencial</span></td></tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="pn">
                    <div className="ph">Anuncios</div>
                    <div className="pb">
                      <p><b>Entrega del avance de investigación</b></p>
                      <p className="mu" style={{ marginTop: 3 }}>Seminario de Investigación I · Subir el avance en PDF al aula virtual antes del 30 de noviembre de 2026.</p>
                    </div>
                  </div>
                  <div className="pn">
                    <div className="ph">Calendario académico</div>
                    <div className="pb">
                      <table>
                        <tbody>
                          <tr><td style={{ width: 56 }}><b>21 nov</b></td><td>Evaluación parcial · A201</td></tr>
                          <tr><td><b>30 nov</b></td><td>Avance de investigación · A205</td></tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="pn aviso"><b>Aviso:</b> Tienes una cuota de pensión por vencer el 30 de noviembre.</div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div><p className="bc">Inicio / {activa ? activa[1] : route}</p><h1>{activa ? activa[1] : route}</h1></div>
              <div className="pn">
                <div className="ph">Portal del Maestrando · React + API PHP/MySQL</div>
                <div className="pb">
                  <p style={{ padding: '12px 8px' }}>Esta sección forma parte del prototipo funcional completo y de los mockups aprobados. En la versión React se valida la integración con la API PHP/MySQL para el inicio de sesión del maestrando y la carga de su matrícula.</p>
                  <div style={{ padding: '0 8px 10px' }}>
                    <button className="bp" onClick={() => setRoute('inicio')}>Volver al panel</button>
                  </div>
                </div>
              </div>
            </>
          )}
          <footer className="ft">© 2026 Universidad Nacional del Centro del Perú · Facultad de Ingeniería de Sistemas · Escuela de Posgrado</footer>
        </main>
      </div>
    </div>
  )
}

export default function App() {
  const [sesion, setSesion] = useState(null)
  return sesion
    ? <Panel sesion={sesion} onSalir={() => setSesion(null)} />
    : <Login onLogin={setSesion} />
}
