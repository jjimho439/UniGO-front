const colorMap = {
  DISPONIBLE: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  PENDIENTE: 'bg-amber-100 text-amber-700 border-amber-200',
  CONFIRMADA: 'bg-blue-100 text-blue-700 border-blue-200',
  COMPLETADA: 'bg-slate-100 text-slate-600 border-slate-200',
  COMPLETADO: 'bg-slate-100 text-slate-600 border-slate-200',
  CANCELADA: 'bg-red-100 text-red-600 border-red-200',
  CANCELADO: 'bg-red-100 text-red-600 border-red-200',
  default: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function Badge({ status, className = '' }) {
  const colors = colorMap[status] || colorMap.default;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-bold rounded-full border ${colors} ${className}`}>
      {status}
    </span>
  );
}
