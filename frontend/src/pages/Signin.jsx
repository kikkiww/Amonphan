import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Signin.css";
import { TbEye, TbEyeClosed } from "react-icons/tb";

export default function Signin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("member");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [showAdmin, setShowAdmin] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    const url =
      role === "admin"
        ? "http://localhost/worky/public/api/admin/login"
        : "http://localhost/worky/public/api/auth/login";

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "เข้าสู่ระบบไม่สำเร็จ");
        return;
      }

      const token = data?.data?.token || data?.token;
      if (!token) {
        setError("ไม่พบ token จาก server");
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("email", email);
      localStorage.setItem("role", role);

      if (role === "member") {
        localStorage.setItem("member_email", data.data.user.email);
        const nickname = data?.data?.user?.nickname;
        localStorage.setItem(
          "username",
          nickname?.trim() ||
            (email.includes("@") ? email.split("@")[0] : "ผู้ใช้")
        );
        navigate("/");
      } else {
        navigate("/admin");
      }
    } catch (err) {
      console.error(err);
      setError("เกิดข้อผิดพลาด กรุณาลองใหม่");
    }
  };

  return (
    <div className="signin-container">
      <div className="signin-box">
        <h2 className="signin-title">เข้าสู่ระบบ {showAdmin && "(Admin)"}</h2>
        <form onSubmit={handleLogin} className="signin-form">
          <label htmlFor="email"></label>
          <input
            id="email"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="password"></label>
          <div className="password-wrapper">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span
              className="toggle-password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <TbEye /> : <TbEyeClosed />}
            </span>
          </div>

          <button type="submit" className="login-btn">
            เข้าสู่ระบบ
          </button>
          {error && <p className="error-message">{error}</p>}
        </form>

        {role === "member" && (
          <div className="register-btn-wrapper">
            <button
              type="button"
              className="register-btnn"
              onClick={() => navigate("/register")}
            >
              สมัครสมาชิก
            </button>
          </div>
        )}

        <div className="admin-login-link">
          {!showAdmin ? (
            <small
              onClick={() => {
                setRole("admin");
                setShowAdmin(true);
              }}
            >
              สำหรับผู้ดูแลระบบ
            </small>
          ) : (
            <small
              onClick={() => {
                setRole("member");
                setShowAdmin(false);
              }}
            >
              กลับสู่การเข้าสู่ระบบสมาชิก
            </small>
          )}
        </div>
      </div>
    </div>
  );
}
