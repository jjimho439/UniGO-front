export const parseJwt = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
};

const stripRolePrefix = (rol) => (typeof rol === 'string' && rol.startsWith('ROLE_') ? rol.slice(5) : rol);

// Devuelve el rol "principal" del usuario (string), sin prefijo ROLE_.
export const getUserRole = (token) => {
  const payload = parseJwt(token);
  if (!payload) return null;

  // Backend UniGO mete los roles como claim "roles": ["ROLE_ADMIN", ...]
  if (Array.isArray(payload.roles) && payload.roles.length > 0) {
    return stripRolePrefix(payload.roles[0]);
  }
  // Fallbacks por si cambia el claim en el futuro
  if (payload.rol) return stripRolePrefix(payload.rol);
  if (payload.role) return stripRolePrefix(payload.role);
  if (Array.isArray(payload.authorities) && payload.authorities.length > 0) {
    const a = payload.authorities[0];
    return stripRolePrefix(a?.authority || a);
  }
  return 'USER';
};

// Devuelve el userId del JWT (claim numérico que mete el backend).
export const getUserId = (token) => {
  const payload = parseJwt(token);
  if (!payload) return null;
  return typeof payload.userId === 'number' ? payload.userId : null;
};

// Devuelve el username (subject del JWT).
export const getUsername = (token) => {
  const payload = parseJwt(token);
  return payload?.sub || null;
};
