import { Link } from 'react-router-dom';
import { Navigation, Car, Search, CreditCard, Star, MapPin, Users, Leaf, ArrowRight, Shield, Zap, TrendingDown } from 'lucide-react';

const STATS = {
  usuariosActivos: 1247,
  viajesCompletados: 3892,
  co2Ahorrado: '12.4 t',
  dineroAhorrado: '28.500€',
};

export default function LandingPage() {
  const stats = STATS;

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* ── Navbar Landing ──────────────────────────────────── */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-lg">
              <Navigation size={22} strokeWidth={2.5} />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-900">UniGo</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors px-4 py-2">
              Iniciar Sesión
            </Link>
            <Link to="/register" className="text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded-xl transition-colors shadow-sm">
              Registrarse
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero Section ────────────────────────────────────── */}
      <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28 px-4">
        {/* Background decorators */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 -right-32 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-50"></div>
          <div className="absolute -bottom-10 -left-20 w-80 h-80 bg-emerald-100 rounded-full blur-3xl opacity-50"></div>
          <div className="absolute top-40 left-1/3 w-64 h-64 bg-violet-100 rounded-full blur-3xl opacity-30"></div>
        </div>
        
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold mb-6 border border-blue-100">
            <Zap size={16} />
            Tu compañero de ruta
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-slate-900 tracking-tight leading-tight">
            La forma más <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-blue-600 via-blue-500 to-emerald-500 bg-clip-text text-transparent">
              práctica de llegar
            </span>
            <br /> a clase
          </h1>
          
          <p className="mt-6 text-lg sm:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Comparte coche con otros estudiantes, ahorra dinero y cuida del planeta. 
            UniGo conecta a alumnos con rutas y horarios similares de forma segura.
          </p>
          
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to="/register" 
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-4 rounded-2xl text-base transition-all shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5"
            >
              Empieza a compartir
              <ArrowRight size={18} />
            </Link>
            <Link 
              to="/login" 
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-700 font-bold px-8 py-4 rounded-2xl text-base transition-all border border-slate-200 shadow-sm"
            >
              Ya tengo cuenta
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats Bar ───────────────────────────────────────── */}
      <section className="bg-slate-900 py-8">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: stats.usuariosActivos.toLocaleString(), label: 'Usuarios activos', icon: Users },
            { value: stats.viajesCompletados.toLocaleString(), label: 'Viajes completados', icon: Car },
            { value: stats.co2Ahorrado, label: 'CO₂ ahorrado', icon: Leaf },
            { value: stats.dineroAhorrado, label: 'Dinero ahorrado', icon: TrendingDown },
          ].map((stat, i) => (
            <div key={i} className="flex flex-col items-center">
              <stat.icon size={22} className="text-blue-400 mb-2" />
              <span className="text-2xl sm:text-3xl font-extrabold text-white">{stat.value}</span>
              <span className="text-slate-400 text-sm mt-1">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Cómo Funciona ───────────────────────────────────── */}
      <section className="py-20 sm:py-28 px-4 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">¿Cómo funciona?</h2>
            <p className="mt-3 text-slate-500 text-lg max-w-xl mx-auto">Compartir coche al campus nunca fue tan fácil</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Shield, title: 'Regístrate', desc: 'Crea tu cuenta con tu correo universitario y verifica tu identidad.', color: 'blue', step: '01' },
              { icon: Car, title: 'Publica o busca', desc: 'Los conductores publican viajes. Los pasajeros buscan el que más les conviene.', color: 'emerald', step: '02' },
              { icon: CreditCard, title: 'Reserva y paga', desc: 'Reserva tu plaza y paga de forma segura a través de la app.', color: 'violet', step: '03' },
              { icon: Star, title: 'Valora', desc: 'Al terminar el viaje, califica tu experiencia para ayudar a la comunidad.', color: 'amber', step: '04' },
            ].map((step, i) => {
              const bgColor = { blue: 'bg-blue-100', emerald: 'bg-emerald-100', violet: 'bg-violet-100', amber: 'bg-amber-100' }[step.color];
              const textColor = { blue: 'text-blue-600', emerald: 'text-emerald-600', violet: 'text-violet-600', amber: 'text-amber-600' }[step.color];
              return (
                <div key={i} className="relative bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
                  <span className="absolute top-4 right-4 text-5xl font-extrabold text-slate-100 select-none group-hover:text-slate-200 transition-colors">{step.step}</span>
                  <div className={`${bgColor} ${textColor} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>
                    <step.icon size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">{step.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Beneficios ──────────────────────────────────────── */}
      <section className="py-20 sm:py-28 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Beneficios para todos</h2>
            <p className="mt-3 text-slate-500 text-lg max-w-xl mx-auto">Más que una app de transporte</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: TrendingDown,
                title: 'Ahorra dinero',
                desc: 'Comparte los gastos de gasolina y aparcamiento. Cada viaje compartido es un ahorro real en tu bolsillo.',
                gradient: 'from-blue-500 to-blue-600',
                bgGlow: 'bg-blue-500/10',
              },
              {
                icon: Leaf,
                title: 'Cuida el planeta',
                desc: 'Menos coches en la carretera significa menos CO₂ emitido. Cada viaje compartido marca la diferencia.',
                gradient: 'from-emerald-500 to-emerald-600',
                bgGlow: 'bg-emerald-500/10',
              },
              {
                icon: Users,
                title: 'Conecta',
                desc: 'Conoce a compañeros de tu universidad que comparten tu ruta. Crea lazos mientras vas a clase.',
                gradient: 'from-violet-500 to-violet-600',
                bgGlow: 'bg-violet-500/10',
              },
            ].map((benefit, i) => (
              <div key={i} className="relative group overflow-hidden rounded-2xl border border-slate-200 bg-white p-8 hover:shadow-lg transition-all duration-300">
                <div className={`absolute -top-20 -right-20 w-48 h-48 ${benefit.bgGlow} rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
                <div className={`bg-gradient-to-br ${benefit.gradient} w-14 h-14 rounded-xl flex items-center justify-center mb-5 text-white shadow-lg`}>
                  <benefit.icon size={28} />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-3">{benefit.title}</h3>
                <p className="text-slate-500 leading-relaxed">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Security Section ────────────────────────────────── */}
      <section className="py-16 px-4 bg-slate-900">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
          <div className="bg-blue-600/20 p-5 rounded-2xl shrink-0">
            <Shield size={48} className="text-blue-400" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">Seguridad y privacidad primero</h2>
            <p className="text-slate-400 leading-relaxed">
              Verificación con correo universitario, datos protegidos con encriptación de extremo a extremo, 
              y uso exclusivo para la comunidad estudiantil. Tu seguridad es nuestra prioridad.
            </p>
          </div>
        </div>
      </section>

      {/* ── CTA Final ───────────────────────────────────────── */}
      <section className="py-20 sm:py-28 px-4 bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
            ¿Listo para compartir el camino?
          </h2>
          <p className="text-slate-500 text-lg mb-8">
            Únete a la comunidad universitaria que ya está ahorrando dinero y cuidando del planeta.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-4 rounded-2xl text-base transition-all shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5"
          >
            Crear cuenta gratis
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer className="bg-slate-900 border-t border-slate-800 py-12 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-lg">
              <Navigation size={18} strokeWidth={2.5} />
            </div>
            <span className="font-extrabold text-lg text-white">UniGo</span>
            <span className="text-slate-500 text-sm ml-2">— Tu compañero de ruta</span>
          </div>
          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} UniGo. Proyecto TFG — Universidad de Sevilla
          </p>
        </div>
      </footer>
    </div>
  );
}
