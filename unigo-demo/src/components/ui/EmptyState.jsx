export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 bg-white rounded-2xl border border-slate-200 border-dashed">
      {Icon && (
        <div className="bg-slate-100 text-slate-400 p-4 rounded-2xl mb-5">
          <Icon size={44} strokeWidth={1.5} />
        </div>
      )}
      <h3 className="text-xl font-bold text-slate-700 mb-1">{title}</h3>
      {description && <p className="text-slate-500 max-w-sm mt-1">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
