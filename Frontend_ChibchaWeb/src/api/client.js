export async function apiRequest(url, options = {}) {
  const { body, headers, ...rest } = options;
  const response = await fetch(url, {
    credentials: 'include',
    ...rest,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.mensaje || `No fue posible completar la solicitud (${response.status}).`);
  }
  return data;
}

export const getJson = (url) => apiRequest(url, { method: 'GET' });
export const postJson = (url, body) => apiRequest(url, { method: 'POST', body });
export const putJson = (url, body) => apiRequest(url, { method: 'PUT', body });
export const patchJson = (url, body) => apiRequest(url, { method: 'PATCH', body });

export const ROLE_LABELS = {
  CLIENTE: 'Cliente',
  DISTRIBUIDOR: 'Distribuidor',
  ANALISTA_DE_DOMINIOS: 'Analista de Dominios',
  ANALISTA_DE_DISTRIBUIDORES: 'Analista de Distribuidores',
  ADMINISTRADOR_DE_USUARIOS: 'Administrador de Usuarios',
  SOPORTE_TECNICO: 'Soporte Técnico',
};

export const ROLE_OPTIONS = [
  { value: 'DISTRIBUIDOR', label: 'Distribuidor' },
  { value: 'ANALISTA_DE_DOMINIOS', label: 'Analista de Dominios' },
  { value: 'ADMINISTRADOR_DE_USUARIOS', label: 'Administrador de Usuarios' },
  { value: 'SOPORTE_TECNICO', label: 'Soporte Técnico' },
  { value: 'ANALISTA_DE_DISTRIBUIDORES', label: 'Analista de Distribuidores' },
];

export const COUNTRY_NAMES = {
  170: 'Colombia',
  32: 'Argentina',
  152: 'Chile',
  218: 'Ecuador',
  484: 'México',
  604: 'Perú',
  724: 'España',
  840: 'Estados Unidos',
  862: 'Venezuela',
};

export function countryLabel(pais) {
  if (!pais) return '—';
  return COUNTRY_NAMES[Number(pais)] || `País ${pais}`;
}

export const PLAN_LABELS = {
  PLATINO: 'Chibcha-Platino',
  PLATA: 'Chibcha-Plata',
  ORO: 'Chibcha-Oro',
};

export const PERIODICIDAD_LABELS = {
  MENSUAL: 'Mensual',
  TRIMESTRAL: 'Trimestral',
  SEMESTRAL: 'Semestral',
  ANUAL: 'Anual',
};

export const PLATAFORMA_LABELS = {
  WINDOWS: 'Windows',
  UNIX: 'Unix',
  LINUX: 'Linux',
};

export const NIVEL_LABELS = {
  SOPORTE_TECNICO: 'Soporte Técnico',
  ADMINISTRADOR_DE_USUARIOS: 'Administrador de Usuarios',
  EXTERNO: 'Externo',
};

export const PRIORIDAD_LABELS = {
  ALTA: 'Alta',
  MEDIA: 'Media',
  BAJA: 'Baja',
};

export const ESTADO_TICKET_LABELS = {
  ABIERTO: 'Abierto',
  EN_PROCESO: 'En proceso',
  RESPONDIDO: 'Respondido',
  CERRADO: 'Cerrado',
};

export const ESTADO_SOLICITUD_LABELS = {
  EN_PROCESO: 'En proceso',
  ACEPTADA: 'Aceptado',
  RECHAZADA: 'Rechazado',
};

export const ESTADO_PAGO_LABELS = {
  PAGADO: 'Confirmado',
  PENDIENTE: 'Pendiente',
  FALLIDO: 'Fallido',
};

export const TIPO_ENTRADA_LABELS = {
  COMENTARIO: 'Comentario',
  DIAGNOSTICO: 'Diagnóstico',
  RESOLUCION: 'Resolución',
};

export function formatShortDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatNumericDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const d = date.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const t = date.toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${d} ${t}`;
}

export function formatCop(amount) {
  const num = Number(amount);
  if (Number.isNaN(num)) return '$ 0 COP';
  return `$ ${num.toLocaleString('es-CO')} COP`;
}

export function shortCode(prefix, id) {
  if (!id) return `${prefix}-0000`;
  return `${prefix}-${String(id).slice(0, 6).toUpperCase()}`;
}

export function initialsOf(nombre, apellidos) {
  const a = (nombre || '').trim()[0] || '';
  const b = (apellidos || '').trim()[0] || '';
  return (a + b).toUpperCase() || 'U';
}

export function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
