import { useEffect, useState } from "react";
import "../styles/UserProfile.css";
import UserSidebar from "../components/UserSidebar";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export default function UserProfile() {
  const [user, setUser] = useState(null);
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [nickname, setNickname] = useState("");
  const [phone, setPhone] = useState("");
  const [profileImage, setProfileImage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const email = localStorage.getItem("email");

    if (!email) return;

    fetch(`http://localhost/worky/public/api/member/profile/${email}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setUser(data.data);
        setFirstname(data.data.firstname);
        setLastname(data.data.lastname);
        setNickname(data.data.nickname);
        setProfileImage(data.data.profile_image || "");
        setPhone(data.data.phone || "");
      })
      .catch((err) => console.error("โหลดข้อมูลผู้ใช้ล้มเหลว", err));
  }, []);

  const handleUpdate = async () => {
    const token = localStorage.getItem("token");
    const email = localStorage.getItem("email");

    try {
      const res = await fetch(
        `http://localhost/worky/public/api/member/profile/${email}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            firstname,
            lastname,
            nickname,
            phone,
            profileImage,
          }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        MySwal.fire({
          title: "อัปเดตสำเร็จ 🎉",
          text: "ข้อมูลของคุณถูกอัปเดตเรียบร้อยแล้ว",
          icon: "success",
          confirmButtonText: "ตกลง",
          confirmButtonColor: "#22c55e",
        });
      } else {
        MySwal.fire({
          title: "อัปเดตไม่สำเร็จ ❌",
          text: data.error || "ไม่สามารถอัปเดตข้อมูลได้",
          icon: "error",
          confirmButtonText: "ลองใหม่อีกครั้ง",
        });
      }
    } catch (err) {
      console.error("เกิดข้อผิดพลาดในการอัปเดต", err);
      MySwal.fire({
        title: "เกิดข้อผิดพลาด ⚠️",
        text: "กรุณาลองใหม่อีกครั้ง",
        icon: "warning",
        confirmButtonText: "ตกลง",
      });
    }
  };

  const handlePhoneChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 3 && value.length <= 6) {
      value = value.replace(/(\d{3})(\d+)/, "$1-$2");
    } else if (value.length > 6) {
      value = value.replace(/(\d{3})(\d{3})(\d+)/, "$1-$2-$3");
    }
    setPhone(value.slice(0, 12));
  };

  if (!user) return <p>Loading...</p>;

  return (
    <div className="user-layout">
      <UserSidebar user={user} />
      <div className="user-page">
        <h4>บัญชี</h4>
        <form className="profile-form" onSubmit={(e) => e.preventDefault()}>
          <div className="form-group">
            <label>อีเมลผู้ใช้งาน *</label>
            <input type="email" value={user.email} disabled />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>ชื่อ *</label>
              <input
                type="text"
                value={firstname}
                onChange={(e) => setFirstname(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>นามสกุล *</label>
              <input
                type="text"
                value={lastname}
                onChange={(e) => setLastname(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>เบอร์โทรศัพท์</label>
              <input
                type="tel"
                placeholder="เช่น 081-234-5678"
                value={phone}
                onChange={handlePhoneChange}
              />
            </div>
            <div className="form-group">
              <label>ชื่อเล่น *</label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
              />
            </div>
          </div>

          <button className="update-btn" type="button" onClick={handleUpdate}>
            อัปเดต
          </button>
        </form>
      </div>
    </div>
  );
}
