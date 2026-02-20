export default function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-obsidian-950">
      <div className="text-center">
        <img src="/logo.webp" alt="Bastet Figures" className="w-24 h-24 mx-auto mb-6 object-contain" />
        <div className="w-16 h-16 mx-auto mb-4 border-2 border-gold-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-gold-400 font-display text-lg tracking-widest">BASTET FIGURES</p>
      </div>
    </div>
  )
}
