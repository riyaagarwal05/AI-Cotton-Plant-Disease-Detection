export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4">
        {children}
      </div>
      <footer className="text-center text-slate-500 text-xs py-4">
        Cotton Leaf Disease Detector • MERN + ML
      </footer>
    </div>
  );
}
