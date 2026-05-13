import { useState, useEffect, useMemo } from 'react';
import {
  Users, Car, MapPin, Star, Trash2, RefreshCw,
  Search, UserCheck, Shield, TrendingUp, Ban, ShieldCheck,
} from 'lucide-react';
import {
  getAllUsuarios, cambiarRolUsuario, banearUsuario, desbanearUsuario,
  getAllViajes, deleteViajeAdmin, updateViajeEstadoAdmin,
  getAllConductores, deleteConductorByIdUsuario,
  getAllPasajeros,
  getAllVehiculos, deleteVehiculo,
} from '../services/admin.service';
import Avatar from '../components/ui/Avatar';

// ── Componentes auxiliares ────────────────────────────────────────────────────

const RolBadge = ({ rol }) => {
  const cfg = rol === 'ADMIN'
    ? 'bg-violet-100 text-violet-700'
    : 'bg-slate-100 text-slate-600';
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${cfg}`}>
      {rol === 'ADMIN' && <Shield size={11} />}
      {rol || 'USER'}
    </span>
  );
};

const EstadoBadge = ({ estado }) => {
  const cfg = {
    DISPONIBLE: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    COMPLETADO: 'bg-blue-100 text-blue-700 border-blue-200',
    CANCELADO:  'bg-red-100 text-red-700 border-red-200',
  }[estado] ?? 'bg-slate-100 text-slate-600 border-slate-200';
  return <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${cfg}`}>{estado}</span>;
};

const ReservaBadge = ({ estado }) => {
  const cfg = {
    CONFIRMADA: 'bg-emerald-100 text-emerald-700',
    PENDIENTE:  'bg-amber-100 text-amber-700',
    CANCELADA:  'bg-red-100 text-red-700',
  }[estado] ?? 'bg-slate-100 text-slate-600';
  return <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${cfg}`}>{estado}</span>;
};

const KpiCard = ({ icon: Icon, label, value, colorBg, sub }) => (
  <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex items-center gap-3 shadow-sm">
    <div className={`p-2.5 rounded-xl ${colorBg} shrink-0`}>
      <Icon size={18} className="text-white" />
    </div>
    <div className="min-w-0">
      <p className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-none">{value}</p>
      <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5 truncate">{label}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5 truncate">{sub}</p>}
    </div>
  </div>
);

const Th = ({ children, right }) => (
  <th className={`px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap ${right ? 'text-right' : ''}`}>
    {children}
  </th>
);

const Td = ({ children, right, muted }) => (
  <td className={`px-4 py-3 text-sm ${muted ? 'text-slate-400' : 'text-slate-700'} ${right ? 'text-right' : ''}`}>
    {children}
  </td>
);

const DeleteBtn = ({ onClick, title }) => (
  <button onClick={onClick} title={title}
    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
    <Trash2 size={15} />
  </button>
);

const EmptyRows = ({ colSpan, search }) => (
  <tr>
    <td colSpan={colSpan} className="px-4 py-14 text-center text-slate-400">
      <Search size={28} className="mx-auto mb-2 opacity-30" />
      <p className="font-medium text-sm">
        {search ? `Sin resultados para "${search}"` : 'No hay registros'}
      </p>
    </td>
  </tr>
);

// ── Constantes ────────────────────────────────────────────────────────────────

const TABS = [
  { id: 'usuarios',    label: 'Usuarios',    icon: Users     },
  { id: 'viajes',      label: 'Viajes',      icon: MapPin    },
  { id: 'conductores', label: 'Conductores', icon: TrendingUp },
  { id: 'pasajeros',   label: 'Pasajeros',   icon: UserCheck },
  { id: 'vehiculos',   label: 'Vehículos',   icon: Car       },
];

// ── Componente principal ──────────────────────────────────────────────────────

export default function AdminDashboard() {
  const [all, setAll] = useState({ usuarios: [], viajes: [], conductores: [], pasajeros: [], vehiculos: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('usuarios');
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => { cargarTodo(); }, []);
  useEffect(() => { setSearch(''); }, [activeTab]);

  const cargarTodo = async () => {
    setLoading(true);
    try {
      const [usuarios, viajes, conductores, pasajeros, vehiculos] = await Promise.all([
        getAllUsuarios(),
        getAllViajes(),
        getAllConductores(),
        getAllPasajeros(),
        getAllVehiculos(),
      ]);
      setAll({
        usuarios:    Array.isArray(usuarios)    ? usuarios    : [],
        viajes:      Array.isArray(viajes)      ? viajes      : [],
        conductores: Array.isArray(conductores) ? conductores : [],
        pasajeros:   Array.isArray(pasajeros)   ? pasajeros   : [],
        vehiculos:   Array.isArray(vehiculos)   ? vehiculos   : [],
      });
    } catch (err) {
      console.error('[Admin] Error cargando datos:', err);
    } finally {
      setLoading(false);
    }
  };

  // ── Filtro de búsqueda ──────────────────────────────────────────────────────
  const rows = useMemo(() => {
    const q = search.toLowerCase().trim();
    const list = all[activeTab] ?? [];
    if (!q) return list;
    const match = (...vals) => vals.some(v => v?.toString().toLowerCase().includes(q));
    return list.filter(item => {
      if (activeTab === 'usuarios')    return match(item.nombre, item.username, item.email, item.rol);
      if (activeTab === 'viajes')      return match(item.origen, item.destino, item.estadoViaje, item.vehiculo?.marca, item.vehiculo?.matricula);
      if (activeTab === 'conductores') return match(item.nombre, item.username);
      if (activeTab === 'pasajeros')   return match(item.nombre, item.username);
      if (activeTab === 'vehiculos')   return match(item.marca, item.modelo, item.matricula, item.color);
      return true;
    });
  }, [all, activeTab, search]);

  // ── Acciones ────────────────────────────────────────────────────────────────
  const withLoading = async (fn) => {
    setActionLoading(true);
    try { await fn(); } finally { setActionLoading(false); }
  };

  const handleCambiarRol = (id, nuevoRol) => withLoading(async () => {
    await cambiarRolUsuario(id, nuevoRol);
    setAll(prev => ({
      ...prev,
      usuarios: prev.usuarios.map(u => u.id === id ? { ...u, rol: nuevoRol } : u),
    }));
  });

  const handleToggleBan = (usuario) => withLoading(async () => {
    if (usuario.baneado) {
      await desbanearUsuario(usuario.id);
      setAll(prev => ({
        ...prev,
        usuarios: prev.usuarios.map(u => u.id === usuario.id ? { ...u, baneado: false } : u),
      }));
    } else {
      if (!window.confirm(`¿Banear a ${usuario.username}? No podrá iniciar sesión.`)) return;
      await banearUsuario(usuario.id);
      setAll(prev => ({
        ...prev,
        usuarios: prev.usuarios.map(u => u.id === usuario.id ? { ...u, baneado: true } : u),
      }));
    }
  });

  const handleEstadoViaje = (id, estado) => withLoading(async () => {
    await updateViajeEstadoAdmin(id, estado);
    setAll(prev => ({
      ...prev,
      viajes: prev.viajes.map(v => v.id === id ? { ...v, estadoViaje: estado } : v),
    }));
  });

  const handleDeleteViaje = (id) => withLoading(async () => {
    if (!window.confirm('¿Eliminar este viaje? Se borrarán sus reservas y mensajes.')) return;
    await deleteViajeAdmin(id);
    setAll(prev => ({ ...prev, viajes: prev.viajes.filter(v => v.id !== id) }));
  });

  const handleDeleteConductor = (idUsuario, nombre) => withLoading(async () => {
    if (!window.confirm(`¿Retirar el rol de conductor a ${nombre}?`)) return;
    await deleteConductorByIdUsuario(idUsuario);
    setAll(prev => ({ ...prev, conductores: prev.conductores.filter(c => c.idUsuario !== idUsuario) }));
  });

  const handleDeleteVehiculo = (id) => withLoading(async () => {
    if (!window.confirm('¿Eliminar este vehículo?')) return;
    await deleteVehiculo(id);
    setAll(prev => ({ ...prev, vehiculos: prev.vehiculos.filter(v => v.id !== id) }));
  });

  // ── KPI cards ───────────────────────────────────────────────────────────────
  const kpis = [
    {
      icon: Users,
      label: 'Usuarios registrados',
      value: all.usuarios.length,
      colorBg: 'bg-blue-500',
      sub: `${all.usuarios.filter(u => u.rol === 'ADMIN').length} admins · ${all.usuarios.filter(u => u.baneado).length} baneados`,
    },
    {
      icon: MapPin,
      label: 'Viajes publicados',
      value: all.viajes.length,
      colorBg: 'bg-emerald-500',
      sub: `${all.viajes.filter(v => v.estadoViaje === 'DISPONIBLE').length} activos · ${all.viajes.filter(v => v.estadoViaje === 'COMPLETADO').length} completados`,
    },
    {
      icon: TrendingUp,
      label: 'Conductores activos',
      value: all.conductores.length,
      colorBg: 'bg-violet-500',
      sub: `${all.pasajeros.length} pasajeros registrados`,
    },
    {
      icon: Car,
      label: 'Vehículos registrados',
      value: all.vehiculos.length,
      colorBg: 'bg-amber-500',
      sub: all.vehiculos.length > 0
        ? `Media: ${(all.vehiculos.length / Math.max(all.conductores.length, 1)).toFixed(1)} por conductor`
        : '',
    },
  ];

  // ── Tablas por pestaña ──────────────────────────────────────────────────────
  const renderContent = () => {
    if (activeTab === 'usuarios') return (
      <table className="w-full text-left">
        <thead className="bg-slate-50 border-b border-slate-100">
          <tr><Th>#</Th><Th>Usuario</Th><Th>Email</Th><Th>Estado</Th><Th>Rol actual</Th><Th right>Acciones</Th></tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {rows.length === 0 ? <EmptyRows colSpan={6} search={search} /> : rows.map(u => (
            <tr key={u.id} className={`hover:bg-slate-50/60 transition-colors ${u.baneado ? 'bg-red-50/40' : ''}`}>
              <Td muted>#{u.id}</Td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <Avatar nombre={u.nombre || '?'} size="sm" />
                  <div>
                    <p className={`font-semibold text-sm leading-tight ${u.baneado ? 'text-red-700 line-through' : 'text-slate-800'}`}>{u.nombre}</p>
                    <p className="text-xs text-slate-400">@{u.username}</p>
                  </div>
                </div>
              </td>
              <Td muted>{u.email}</Td>
              <td className="px-4 py-3">
                {u.baneado
                  ? <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-red-100 text-red-700"><Ban size={11} /> Baneado</span>
                  : <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-700"><ShieldCheck size={11} /> Activo</span>
                }
              </td>
              <td className="px-4 py-3"><RolBadge rol={u.rol} /></td>
              <td className="px-4 py-3 text-right">
                <div className="flex items-center justify-end gap-2">
                  <select
                    value={u.rol || 'USER'}
                    disabled={actionLoading || u.baneado}
                    onChange={e => handleCambiarRol(u.id, e.target.value)}
                    className="text-xs font-semibold border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer disabled:opacity-50"
                  >
                    <option value="USER">USER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                  <button
                    onClick={() => handleToggleBan(u)}
                    disabled={actionLoading}
                    title={u.baneado ? 'Desbanear usuario' : 'Banear usuario'}
                    className={`p-1.5 rounded-lg transition-colors disabled:opacity-50 ${
                      u.baneado
                        ? 'text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700'
                        : 'text-slate-400 hover:bg-red-50 hover:text-red-600'
                    }`}
                  >
                    {u.baneado ? <ShieldCheck size={15} /> : <Ban size={15} />}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );

    if (activeTab === 'viajes') return (
      <table className="w-full text-left">
        <thead className="bg-slate-50 border-b border-slate-100">
          <tr><Th>#</Th><Th>Ruta</Th><Th>Fecha · Hora</Th><Th>Plazas · Precio</Th><Th>Vehículo</Th><Th>Estado</Th><Th right>Acc.</Th></tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {rows.length === 0 ? <EmptyRows colSpan={7} search={search} /> : rows.map(v => (
            <tr key={v.id} className="hover:bg-slate-50/60 transition-colors">
              <Td muted>#{v.id}</Td>
              <td className="px-4 py-3">
                <p className="font-semibold text-slate-800 text-sm">{v.origen}</p>
                <p className="text-xs text-slate-400">→ {v.destino}</p>
              </td>
              <td className="px-4 py-3">
                <p className="text-sm text-slate-700">{v.fechaSalida}</p>
                <p className="text-xs text-slate-400">{v.horaSalida || '—'}</p>
              </td>
              <td className="px-4 py-3">
                <p className="text-sm font-medium text-slate-700">{v.plazasDisponibles} plazas</p>
                <p className="text-xs text-slate-400">{v.precioPorPlaza?.toFixed(2)}€</p>
              </td>
              <td className="px-4 py-3">
                {v.vehiculo
                  ? <span className="text-sm text-slate-600">{v.vehiculo.marca} {v.vehiculo.modelo}</span>
                  : <span className="text-xs text-slate-300">—</span>}
              </td>
              <td className="px-4 py-3">
                <select
                  value={v.estadoViaje}
                  disabled={actionLoading}
                  onChange={e => handleEstadoViaje(v.id, e.target.value)}
                  className={`px-2.5 py-1.5 text-xs font-bold rounded-lg border outline-none cursor-pointer disabled:opacity-50 ${
                    v.estadoViaje === 'DISPONIBLE' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                    v.estadoViaje === 'CANCELADO'  ? 'bg-red-100 text-red-700 border-red-200' :
                                                     'bg-blue-100 text-blue-700 border-blue-200'
                  }`}
                >
                  <option value="DISPONIBLE">DISPONIBLE</option>
                  <option value="COMPLETADO">COMPLETADO</option>
                  <option value="CANCELADO">CANCELADO</option>
                </select>
              </td>
              <Td right>
                <DeleteBtn onClick={() => handleDeleteViaje(v.id)} title="Eliminar viaje" />
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    );

    if (activeTab === 'conductores') return (
      <table className="w-full text-left">
        <thead className="bg-slate-50 border-b border-slate-100">
          <tr><Th>#</Th><Th>Conductor</Th><Th>Reputación</Th><Th>Valoraciones</Th><Th>Vehículos</Th><Th right>Acc.</Th></tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {rows.length === 0 ? <EmptyRows colSpan={6} search={search} /> : rows.map(c => (
            <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
              <Td muted>#{c.id}</Td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <Avatar nombre={c.nombre || '?'} size="sm" />
                  <div>
                    <p className="font-semibold text-slate-800 text-sm leading-tight">{c.nombre}</p>
                    <p className="text-xs text-slate-400">@{c.username}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <Star size={14} className="text-amber-400 fill-amber-400 shrink-0" />
                  <span className="font-bold text-slate-700 text-sm">
                    {typeof c.reputacion === 'number' && c.reputacion >= 0 ? c.reputacion.toFixed(1) : '—'}
                  </span>
                </div>
              </td>
              <Td>{c.numValoraciones ?? 0}</Td>
              <td className="px-4 py-3">
                <span className="text-sm text-slate-600">{c.vehiculos?.length ?? 0} vehículo(s)</span>
                {c.vehiculos?.length > 0 && (
                  <p className="text-xs text-slate-400 truncate max-w-[160px]">
                    {c.vehiculos.map(v => `${v.marca} ${v.modelo}`).join(', ')}
                  </p>
                )}
              </td>
              <Td right>
                <DeleteBtn onClick={() => handleDeleteConductor(c.idUsuario, c.nombre)} title="Retirar rol conductor" />
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    );

    if (activeTab === 'pasajeros') return (
      <table className="w-full text-left">
        <thead className="bg-slate-50 border-b border-slate-100">
          <tr><Th>#</Th><Th>Pasajero</Th><Th>ID de usuario</Th></tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {rows.length === 0 ? <EmptyRows colSpan={3} search={search} /> : rows.map(p => (
            <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
              <Td muted>#{p.id}</Td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <Avatar nombre={p.nombre || '?'} size="sm" />
                  <div>
                    <p className="font-semibold text-slate-800 text-sm leading-tight">{p.nombre}</p>
                    <p className="text-xs text-slate-400">@{p.username}</p>
                  </div>
                </div>
              </td>
              <Td muted>Usuario #{p.idUsuario}</Td>
            </tr>
          ))}
        </tbody>
      </table>
    );

    if (activeTab === 'vehiculos') return (
      <table className="w-full text-left">
        <thead className="bg-slate-50 border-b border-slate-100">
          <tr><Th>#</Th><Th>Vehículo</Th><Th>Color</Th><Th>Matrícula</Th><Th>Conductor</Th><Th right>Acc.</Th></tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {rows.length === 0 ? <EmptyRows colSpan={6} search={search} /> : rows.map(v => (
            <tr key={v.id} className="hover:bg-slate-50/60 transition-colors">
              <Td muted>#{v.id}</Td>
              <td className="px-4 py-3">
                <p className="font-semibold text-slate-800 text-sm">{v.marca} {v.modelo}</p>
              </td>
              <Td>{v.color || '—'}</Td>
              <td className="px-4 py-3">
                <span className="font-mono text-xs font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg tracking-widest">
                  {v.matricula}
                </span>
              </td>
              <Td muted>Conductor #{v.idConductor}</Td>
              <Td right>
                <DeleteBtn onClick={() => handleDeleteVehiculo(v.id)} title="Eliminar vehículo" />
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  // ── Skeleton ─────────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="pb-12 space-y-6 animate-pulse">
      <div className="h-8 w-64 bg-slate-200 rounded-xl" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-24 bg-slate-200 rounded-2xl" />)}
      </div>
      <div className="h-12 bg-slate-200 rounded-2xl" />
      <div className="h-72 bg-slate-200 rounded-2xl" />
    </div>
  );

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div className="pb-12 space-y-6">

      {/* Cabecera */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Panel de Control</h1>
          <p className="text-slate-500 mt-1">Gestión integral de usuarios, viajes y vehículos</p>
        </div>
        <button
          onClick={cargarTodo}
          disabled={loading}
          className="flex items-center gap-2 text-sm font-semibold text-slate-600 border border-slate-200 rounded-xl px-4 py-2.5 hover:bg-slate-50 transition disabled:opacity-50"
        >
          <RefreshCw size={15} /> Actualizar
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(k => <KpiCard key={k.label} {...k} />)}
      </div>

      {/* Panel de tabla */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

        {/* Tabs */}
        <div className="flex overflow-x-auto border-b border-slate-100 px-3 pt-2 gap-1 scrollbar-none">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const count = all[tab.id]?.length ?? 0;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-sm font-semibold whitespace-nowrap transition-all border-b-2 -mb-px ${
                  active
                    ? 'border-blue-600 text-blue-600 bg-blue-50/40'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Icon size={14} />
                {tab.label}
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                  active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Buscador */}
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
          <div className="relative w-full max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={`Buscar en ${TABS.find(t => t.id === activeTab)?.label.toLowerCase()}…`}
              className="w-full pl-8 pr-4 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
        </div>

        {/* Tabla */}
        <div className={`overflow-x-auto ${actionLoading ? 'opacity-60 pointer-events-none' : ''}`}>
          {renderContent()}
        </div>

        {/* Pie */}
        <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-400 font-medium">
          <span>
            {rows.length} de {all[activeTab]?.length ?? 0} registros
            {search && <span> · filtrando por <b className="text-slate-500">"{search}"</b></span>}
          </span>
          {actionLoading && <span className="text-blue-500 animate-pulse">Guardando…</span>}
        </div>
      </div>
    </div>
  );
}
