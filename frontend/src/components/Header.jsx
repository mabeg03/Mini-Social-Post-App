import { useAuth } from "../context/AuthContext";

function initials(name) {
  return (name || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="top-bar">
      <h1>Social</h1>
      <div className="top-actions">
        <button className="avatar-btn" type="button" onClick={logout} title="Logout">
          {initials(user?.name)}
        </button>
      </div>
    </header>
  );
}
