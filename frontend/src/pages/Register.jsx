import { useState } from "react";
import Navbar from "../components/Navbar";
import "../styles/Register.css";
import { TbEye, TbEyeClosed } from "react-icons/tb";
import { useNavigate } from "react-router-dom";

const Register = () => {
  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    email: "",
    nickname: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  // ✅ ฟังก์ชันเปลี่ยนค่า input
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  // ✅ ตรวจสอบข้อมูลก่อนส่ง
  const validate = () => {
    if (!formData.firstname.trim()) return "กรุณากรอกชื่อ";
    if (!formData.lastname.trim()) return "กรุณากรอกนามสกุล";
    if (!formData.email.trim()) return "กรุณากรอกอีเมล";
    if (!/\S+@\S+\.\S+/.test(formData.email)) return "รูปแบบอีเมลไม่ถูกต้อง";
    if (!formData.password || formData.password.length < 6)
      return "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
    if (formData.password !== formData.confirmPassword)
      return "รหัสผ่านไม่ตรงกัน";
    return "";
  };

  // ✅ ฟังก์ชันส่งข้อมูลไป backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) return setError(validationError);

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        "http://localhost/worky/public/api/auth/signup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            firstname: formData.firstname,
            lastname: formData.lastname,
            email: formData.email,
            nickname: formData.nickname || null,
            phone: formData.phone || null,
            password: formData.password,
            password_confirmation: formData.confirmPassword,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSuccess("สมัครสมาชิกสำเร็จ! กำลังนำคุณไปยังหน้าเข้าสู่ระบบ...");
        setFormData({
          firstname: "",
          lastname: "",
          email: "",
          nickname: "",
          phone: "",
          password: "",
          confirmPassword: "",
        });

        // ✅ เปลี่ยนหน้าไป Signin
        setTimeout(() => navigate("/signin"), 1500);
      } else {
        setError(
          data.errors
            ? Object.values(data.errors).flat().join(", ")
            : data.message || "เกิดข้อผิดพลาดในการสมัครสมาชิก"
        );
      }
    } catch (err) {
      console.error(err);
      setError("เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setLoading(false);
    }
  };

  // ✅ toggle การมองเห็นรหัสผ่าน
  const togglePassword = (field) => {
    if (field === "password") setShowPassword((prev) => !prev);
    else setShowConfirmPassword((prev) => !prev);
  };

  return (
    <div className="register-page">
      <Navbar />
      <main className="register-main">
        <div className="register-card ">
          <h2 className="register-title">สมัครสมาชิก</h2>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <form onSubmit={handleSubmit} className="register-form">
            <div className="form-row">
              <Input
                label="ชื่อ"
                name="firstname"
                value={formData.firstname}
                onChange={handleChange}
                required
                placeholder="Firstname"
              />
              <Input
                label="นามสกุล"
                name="lastname"
                value={formData.lastname}
                onChange={handleChange}
                required
                placeholder="Lastname"
              />
            </div>

            <div className="form-row">
              <Input
                label="อีเมลผู้ใช้งาน"
                name="email"
                value={formData.email}
                onChange={handleChange}
                type="email"
                required
                placeholder="Email"
              />
              <Input
                label="ชื่อเล่น"
                name="nickname"
                value={formData.nickname}
                onChange={handleChange}
                placeholder="Nickname"
              />
            </div>

            <Input
              label="เบอร์โทรศัพท์"
              name="phone"
              type="tel"
              inputMode="numeric"
              placeholder="000-000-0000"
              value={formData.phone}
              onChange={(e) => {
                let value = e.target.value.replace(/\D/g, ""); // เอาเฉพาะตัวเลข

                if (value.length > 3 && value.length <= 6) {
                  value = value.replace(/(\d{3})(\d+)/, "$1-$2"); // 081-234
                } else if (value.length > 6) {
                  value = value.replace(/(\d{3})(\d{3})(\d+)/, "$1-$2-$3"); // 081-234-5678
                }

                setFormData((prev) => ({ ...prev, phone: value.slice(0, 12) }));
              }}
              maxLength="12"
              full
            />
            <div className="form-row">
              <PasswordInput
                label="รหัสผ่าน"
                name="password"
                value={formData.password}
                onChange={handleChange}
                show={showPassword}
                toggle={() => togglePassword("password")}
                placeholder="Password"
              />
              <PasswordInput
                label="ยืนยันรหัสผ่าน"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                show={showConfirmPassword}
                toggle={() => togglePassword("confirmPassword")}
                placeholder="Confirmpassword"
              />
            </div>

            <div className="button-wrapper">
              <button type="submit" className="register-btn" disabled={loading}>
                {loading ? "กำลังสมัครสมาชิก..." : "สมัครสมาชิก"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

// ✅ Input Component ที่รองรับ placeholder
const Input = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  full = false,
  placeholder = "",
}) => (
  <div className={`form-group ${full ? "full-width" : ""}`}>
    <label htmlFor={name} className="form-label">
      {label} {required && <span className="required">*</span>}
    </label>
    <input
      id={name}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      className="form-input"
      required={required}
      placeholder={placeholder}
    />
  </div>
);

// ✅ PasswordInput Component ที่รองรับ placeholder
const PasswordInput = ({
  label,
  name,
  value,
  onChange,
  show,
  toggle,
  placeholder = "",
}) => (
  <div className="form-group">
    <label htmlFor={name} className="form-label">
      {label} <span className="required">*</span>
    </label>
    <div className="password-container">
      <input
        id={name}
        name={name}
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        className="form-input password-input"
        required
        placeholder={placeholder}
      />
      <span className="password-toggle" onClick={toggle}>
        {show ? <TbEye /> : <TbEyeClosed />}
      </span>
    </div>
  </div>
);

export default Register;
