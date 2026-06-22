export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-600/20 border border-amber-600/30 mb-4">
            <span className="text-3xl">⚔️</span>
          </div>
          <h1 className="text-2xl font-bold text-zinc-100">D&D Campaign Manager</h1>
          <p className="text-sm text-zinc-500 mt-1">Gerencie suas campanhas com facilidade</p>
        </div>
        {children}
      </div>
    </div>
  );
}
