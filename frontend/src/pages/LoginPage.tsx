import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail, ShieldAlert } from 'lucide-react';
import { ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { usuario, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (usuario) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !email.includes('@')) {
      setError('Ingresa un correo electrónico institucional válido.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('No se pudo conectar con el servidor de autenticación.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.25rem' }}>
          <div className="brand-icon">
            <ShieldAlert size={22} color="#ffffff" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.35rem', color: 'var(--blue-950)' }}>
              SATD - COE Bolivia
            </h1>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--slate-600)' }}>
              Sistema de Apoyo a la Toma de Decisiones
            </p>
          </div>
        </div>

        <div className="alert alert-warning" style={{ marginBottom: '1.25rem' }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: '0.82rem' }}>
            Acceso restringido al personal autorizado del Centro de Operaciones de Emergencia.
            Toda acción queda registrada en bitácora.
          </div>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <label className="form-label" htmlFor="login-email">
              Correo electrónico
            </label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={16}
                style={{
                  position: 'absolute',
                  left: 11,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--slate-500)',
                }}
              />
              <input
                id="login-email"
                type="email"
                className="form-control"
                style={{ paddingLeft: '2.2rem' }}
                placeholder="usuario@coe.gob.bo"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '1.25rem' }}>
            <label className="form-label" htmlFor="login-password">
              Contraseña
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                style={{
                  position: 'absolute',
                  left: 11,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--slate-500)',
                }}
              />
              <input
                id="login-password"
                type={showPass ? 'text' : 'password'}
                className="form-control"
                style={{ paddingLeft: '2.2rem', paddingRight: '2.4rem' }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label="Mostrar u ocultar contraseña"
                style={{
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--slate-500)',
                }}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.72rem' }}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 size={17} className="spin" />
                <span>Autenticando...</span>
              </>
            ) : (
              <span>Iniciar sesión segura</span>
            )}
          </button>
        </form>

        <div
          style={{
            marginTop: '1.25rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--slate-200)',
            fontSize: '0.78rem',
            color: 'var(--slate-600)',
          }}
        >
          <strong>Cuentas institucionales configuradas:</strong>
          <div style={{ marginTop: '0.35rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {['admin@coe.gob.bo', 'analista@coe.gob.bo', 'comandante@coe.gob.bo'].map((mail) => (
              <button
                key={mail}
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setEmail(mail)}
              >
                {mail}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
