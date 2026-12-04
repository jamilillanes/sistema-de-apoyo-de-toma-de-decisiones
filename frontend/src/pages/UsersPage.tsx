import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, UserPlus, Users } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useToast } from '../context/ToastContext';
import { RolItem, Usuario } from '../types';

export function UsersPage() {
  const { showError, showSuccess } = useToast();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [roles, setRoles] = useState<RolItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rolId, setRolId] = useState<number>(2);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ usuarios: Usuario[]; roles: RolItem[] }>('/auth/usuarios');
      setUsuarios(res.usuarios);
      setRoles(res.roles);
      if (res.roles.length > 0) {
        setRolId((prev) => prev || res.roles[0].id);
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Error al cargar usuarios.');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !email.trim() || password.length < 8) {
      showError('Completa todos los campos (contraseña mínima de 8 caracteres).');
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch('/auth/usuarios', {
        method: 'POST',
        body: JSON.stringify({ nombre, email, password, rol_id: Number(rolId) }),
      });
      showSuccess('Usuario creado con contraseña cifrada en bcrypt.');
      setNombre('');
      setEmail('');
      setPassword('');
      await loadData();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'No se pudo crear el usuario.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (u: Usuario) => {
    try {
      await apiFetch(`/auth/usuarios/${u.id}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ activo: !u.activo }),
      });
      showSuccess(`Estado de ${u.nombre} actualizado.`);
      await loadData();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'No se pudo actualizar el estado.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Gestión de Usuarios y Roles</h1>
          <p className="page-subtitle">
            Control de acceso del COE con contraseñas cifradas mediante bcrypt y tokens JWT.
          </p>
        </div>
      </div>

      <div className="grid-2">
        <section className="card">
          <h2 className="card-title">
            <UserPlus size={18} color="var(--blue-600)" />
            Registrar Nuevo Operador
          </h2>
          <form onSubmit={handleCreate}>
            <div className="form-group" style={{ marginBottom: '0.85rem' }}>
              <label className="form-label">Nombre completo</label>
              <input
                type="text"
                className="form-control"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: '0.85rem' }}>
              <label className="form-label">Correo electrónico</label>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: '0.85rem' }}>
              <label className="form-label">Contraseña (mín. 8 caracteres)</label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label">Rol en el COE</label>
              <select
                className="form-control"
                value={rolId}
                onChange={(e) => setRolId(Number(e.target.value))}
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nombre}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Creando...' : 'Crear usuario'}
            </button>
          </form>
        </section>

        <section className="card">
          <h2 className="card-title">
            <Users size={18} color="var(--blue-600)" />
            Usuarios Autorizados
          </h2>
          {loading ? (
            <div className="loading-box">
              <Loader2 size={20} className="spin" />
              <span>Cargando usuarios...</span>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Usuario</th>
                    <th>Rol</th>
                    <th>Estado</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.nombre}</strong>
                        <div>
                          <small style={{ color: 'var(--slate-600)' }}>{u.email}</small>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-info">{u.rol}</span>
                      </td>
                      <td>
                        <span className={`badge ${u.activo ? 'badge-bajo' : 'badge-critico'}`}>
                          {u.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-sm ${u.activo ? 'btn-danger' : 'btn-primary'}`}
                          onClick={() => handleToggle(u)}
                        >
                          {u.activo ? 'Desactivar' : 'Activar'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
