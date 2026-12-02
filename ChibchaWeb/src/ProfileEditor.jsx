import { useEffect, useState } from 'react';

export function ProfileEditor() {
  const [form, setForm] = useState(null); const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(''); const [error, setError] = useState('');
  useEffect(() => { fetch('/api/usuarios/perfil', { credentials: 'include' }).then(async (r) => { const d = await r.json().catch(() => null); if (!r.ok) throw new Error(d?.mensaje || 'No se pudo cargar el perfil.'); setForm(d); }).catch((e) => setError(e.message)); }, []);
  const update = (e) => setForm((old) => ({ ...old, [e.target.name]: e.target.value }));
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/usuarios/perfil', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, pais: Number(form.pais) }) });
      const data = await response.json().catch(() => null); if (!response.ok) throw new Error(data?.mensaje || 'No se pudieron guardar los cambios.');
      setForm(data); setNotice('Los datos del perfil fueron actualizados.');
    } catch (failure) { setError(failure.message); } finally { setBusy(false); }
  };
  if (!form) return <p className="lead">{error || 'Cargando perfil…'}</p>;
  return <form onSubmit={save}><span className="eyebrow">Perfil</span><h2>Información personal y de contacto</h2>{notice && <p className="form-message success">{notice}</p>}{error && <p className="form-message error">{error}</p>}<div className="admin-form-grid">
    {[['Nombre','nombre'],['Apellidos','apellidos'],['Tipo/Número de documento','identificacion'],['Correo electrónico','correo'],['País · código numérico','pais'],['Ciudad','ciudad'],['Dirección','direccionResidencia'],['Teléfono','telefono']].map(([label,name]) => <label className="field" key={name}>{label}<input name={name} type={name === 'correo' ? 'email' : name === 'pais' ? 'number' : 'text'} value={form[name] ?? ''} onChange={update} required={name !== 'direccionResidencia'} /></label>)}
    </div><div className="detail-actions"><button className="button" disabled={busy}>Guardar cambios</button></div></form>;
}
