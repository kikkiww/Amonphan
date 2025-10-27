import { useNavigate } from "react-router-dom";
import { FiLogOut } from "react-icons/fi"; // ✅ ต้อง import icon
import "../../styles/admin/AdminNavbar.css";

export default function AdminNavbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("email");
    localStorage.setItem("role", "member");
    navigate("/signin");
  };

  const role = localStorage.getItem("role");

  if (role !== "admin") return null;

  return (
    <nav className="admin-navbar">
      <div className="navbar-left">
        <div
          className="logo"
          onClick={() => navigate("/admin")}
          style={{ cursor: "pointer", fontWeight: "bold", color: "red" }}
        >
          Worky Admin
        </div>
      </div>

      <div className="actions">
        <div
          className="logout"
          onClick={handleLogout}
          style={{ cursor: "pointer" }}
        >
          <FiLogOut size={20} /> Logout
        </div>
      </div>
    </nav>
  );
}
