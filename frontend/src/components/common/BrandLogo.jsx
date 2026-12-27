import logo from '../../assets/logo.svg';

export default function BrandLogo({
  size = 'md',
  dark = false,
  subtitle = 'Task Workspace',
  showWordmark = true,
}) {
  const sizes = {
    sm: { box: 'h-8 w-8', title: 'text-base', sub: 'text-[10px]' },
    md: { box: 'h-9 w-9', title: 'text-lg', sub: 'text-[11px]' },
    lg: { box: 'h-11 w-11', title: 'text-xl', sub: 'text-xs' },
  };

  const current = sizes[size] || sizes.md;

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div className="relative shrink-0">
        <img
          src={logo}
          alt="TaskFlow logo"
          className={`${current.box} rounded-xl shadow-sm`}
        />
      </div>
      {showWordmark && (
        <div className="leading-tight">
          <div className="flex items-center gap-1.5">
            <span
              className={`${current.title} font-bold tracking-tight ${
                dark ? 'text-white' : 'text-slate-900'
              }`}
            >
              TaskFlow
            </span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${
                dark
                  ? 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-400/30'
                  : 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/15'
              }`}
            >
              Pro
            </span>
          </div>
          {subtitle && (
            <span
              className={`block ${current.sub} font-medium ${
                dark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
