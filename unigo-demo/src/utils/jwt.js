export const parseJwt = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/, '/');
    const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
};

export const getUserRole = (token) => {
  const payload = parseJwt(token);
  if (!payload) return null;
  // Ajustar la clave "role", "roles" o "authorities" basada en cómo envíe Spring Boot el claims
  // Por defecto suele ser auth, role o un array
  if (payload.rol || payload.role) return payload.rol || payload.role;
  if (payload.authorities && payload.authorities.length > 0) {
    return payload.authorities[0].authority || payload.authorities[0];
  }
  return 'USER'; // Default fallback
};
