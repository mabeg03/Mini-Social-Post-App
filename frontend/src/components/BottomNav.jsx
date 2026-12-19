function Icon({ children }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      {children}
    </svg>
  );
}

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      <button type="button" className="nav-item">
        <Icon>
          <path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-8.5z" />
        </Icon>
        Home
      </button>
      <button type="button" className="nav-item">
        <Icon>
          <rect x="5" y="4" width="14" height="16" rx="2" />
          <path d="M8 9h8M8 13h8M8 17h5" />
        </Icon>
        Tasks
      </button>
      <button type="button" className="nav-item active">
        <span className="nav-social">
          <Icon>
            <circle cx="12" cy="12" r="8" />
            <path d="M4 12h16M12 4c2.5 2.8 2.5 13.2 0 16M12 4c-2.5 2.8-2.5 13.2 0 16" />
          </Icon>
        </span>
        Social
      </button>
      <button type="button" className="nav-item">
        <Icon>
          <path d="M8 20h8M12 16v4M7 4h10v4a5 5 0 0 1-10 0V4z" />
          <path d="M7 6H5a2 2 0 0 0 2 4M17 6h2a2 2 0 0 1-2 4" />
        </Icon>
        Leader Board
      </button>
      <button type="button" className="nav-item">
        <Icon>
          <path d="M5 6h14v9H8l-3 3V6z" />
        </Icon>
        Chat
      </button>
    </nav>
  );
}
