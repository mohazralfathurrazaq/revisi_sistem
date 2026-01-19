export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <div className="bg-slate-900 p-8 rounded-xl w-96 border border-slate-800">
        <h1 className="text-2xl font-bold mb-6 text-emerald-400">
          Login Madrasah
        </h1>

        <input
          type="text"
          placeholder="Username"
          className="w-full mb-4 p-3 rounded bg-slate-800 outline-none"
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full mb-6 p-3 rounded bg-slate-800 outline-none"
        />

        <button className="w-full bg-emerald-600 py-3 rounded-lg font-semibold">
          Login
        </button>
      </div>
    </div>
  )
}
