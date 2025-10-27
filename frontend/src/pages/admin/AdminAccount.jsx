import { useEffect, useState } from "react";
import "../../styles/admin/AdminAccount.css";
import AdminNavbar from "../../components/admin/NavberAd";
import AdminSidebar from "../../components/admin/SideberAd";

export default function AdminAccount() {
  const [admin, setAdmin] = useState(null);
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [message, setMessage] = useState("");
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const email = localStorage.getItem("email");

    fetch(`http://localhost/worky/public/api/admin/profile/${email}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setAdmin(data.data);
          setFirstname(data.data.firstname || "");
          setLastname(data.data.lastname || "");
        } else {
          setMessage(data.error || "ไม่สามารถโหลดข้อมูลได้");
          setShowPopup(true);
        }
      })
      .catch((err) => {
        console.error("โหลดข้อมูลผู้ดูแลระบบล้มเหลว:", err);
        setMessage("เกิดข้อผิดพลาดในการโหลดข้อมูล");
        setShowPopup(true);
      });
  }, []);

  const handleUpdate = async () => {
    const token = localStorage.getItem("token");
    const email = admin?.email;
    if (!email) return;

    try {
      const res = await fetch(
        `http://localhost/worky/public/api/admin/profile/${email}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ firstname, lastname }),
        }
      );

      const data = await res.json();
      if (res.ok) {
        setMessage(" อัปเดตข้อมูลสำเร็จ");
      } else {
        setMessage(data.error || "อัปเดตไม่สำเร็จ");
      }
      setShowPopup(true);
    } catch (err) {
      console.error("เกิดข้อผิดพลาดในการอัปเดต:", err);
      setMessage("เกิดข้อผิดพลาด กรุณาลองใหม่");
      setShowPopup(true);
    }
  };

  const closePopup = () => {
    setShowPopup(false);
    setMessage("");
  };

  if (!admin) return <p>กำลังโหลดข้อมูล...</p>;

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <div className="admin-account-page">
        <h4>บัญชี</h4>

        <form
          className="admin-account-form"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="admin-form-group">
            <label>อีเมลผู้ดูแลระบบ *</label>
            <input type="email" value={admin.email} disabled />
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>ชื่อ *</label>
              <input
                type="text"
                value={firstname}
                onChange={(e) => setFirstname(e.target.value)}
              />
            </div>

            <div className="admin-form-group">
              <label>นามสกุล *</label>
              <input
                type="text"
                value={lastname}
                onChange={(e) => setLastname(e.target.value)}
              />
            </div>
          </div>

          <button
            className="admin-update-btn"
            type="button"
            onClick={handleUpdate}
          >
            อัปเดต
          </button>

          {showPopup && (
            <div className="admin-popup-overlay">
              <div className="admin-popup-content">
                <p>{message}</p>
                <button onClick={closePopup}>ปิด</button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
