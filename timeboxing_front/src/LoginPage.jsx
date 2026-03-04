// LoginPage.jsx
export default function LoginPage({ onLogin }) {
  const handleLogin = () => {
    onLogin({ name: "Agustín" });
  };

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="bg-white shadow-md rounded p-6 w-80">
        <h2 className="text-xl font-bold mb-4">Login</h2>
        <button
          onClick={handleLogin}
          className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
        >
          Entrar
        </button>
      </div>
    </div>
  );
}