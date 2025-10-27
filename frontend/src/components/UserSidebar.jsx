// import "../styles/UserSidebar.css";
// import { RxArchive, RxPerson, RxReader } from "react-icons/rx";
// import { FiLogOut } from "react-icons/fi";
// import { Link, useNavigate } from "react-router-dom";

// export default function UserSidebar({ user }) {
//   const navigate = useNavigate();
//   const handleLogout = () => {
//     localStorage.removeItem("token");
//     localStorage.removeItem("username");
//     localStorage.removeItem("email");
//     navigate("/signin");
//   };
//   return (
//     <div className="usersidebar">
//       <div className="usersidebar-top">
//         <div className="profile-info">
//           <img
//             src="./src/assets/hikun-Photoroom.png"
//             alt="User Avatar"
//             className="avatar"
//           />
//           <h4>
//             {user?.firstname} {user?.lastname}
//           </h4>
//           <p>{user?.nickname}</p>
//         </div>
//         <ul className="usersidebar-menu">
//           <li>
//             <Link
//               to="/profile"
//               style={{
//                 display: "flex",
//                 alignItems: "center",
//                 gap: "8px",
//                 textDecoration: "none",
//                 color: "#333",
//               }}
//             >
//               <RxPerson size={22} /> บัญชี
//             </Link>
//           </li>
//           <li>
//             <Link
//               to="/orders"
//               style={{
//                 display: "flex",
//                 alignItems: "center",
//                 gap: "8px",
//                 textDecoration: "none",
//                 color: "#333",
//               }}
//             >
//               <RxArchive size={22} /> คำสั่งซื้อ
//             </Link>
//           </li>
//           <li>
//             <Link
//               to="/paymenthistory"
//               style={{
//                 display: "flex",
//                 alignItems: "center",
//                 gap: "8px",
//                 textDecoration: "none",
//                 color: "#333",
//               }}
//             >
//               <RxReader size={22} /> ประวัติการสั่งซื้อ
//             </Link>
//           </li>
//         </ul>
//       </div>
//       <div className="logout" onClick={handleLogout}>
//         <FiLogOut size={20} /> Logout
//       </div>
//     </div>
//   );
// }
import "../styles/UserSidebar.css";
import { RxArchive, RxPerson, RxReader } from "react-icons/rx";
import { FiLogOut } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import axios from "axios";

export default function UserSidebar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [profileImage, setProfileImage] = useState(
    localStorage.getItem("profile_image") || ""
  );
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  const token = localStorage.getItem("token");
  const email = localStorage.getItem("email");

  // ✅ โหลดข้อมูลโปรไฟล์
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(
          `http://localhost/worky/public/api/member/profile/${email}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        // ✅ ดึง data จาก res.data.data (ไม่ใช่ res.data)
        const data = res.data.data;

        setUser({
          firstname: data.firstname,
          lastname: data.lastname,
          nickname: data.nickname,
        });

        console.log("profile image from API:", data.profile_image);

        if (data.profile_image?.startsWith("http")) {
          setProfileImage(data.profile_image);
        } else if (data.profile_image) {
          setProfileImage(
            `http://localhost/worky/public/uploads/profiles/${data.profile_image}`
          );
        } else {
          setProfileImage(
            "http://localhost/worky/public/uploads/profiles/default.png"
          );
        }

        // ✅ เก็บใน localStorage เผื่อรีเฟรช
        localStorage.setItem("profile_image", data.profile_image || "");
      } catch (err) {
        console.error("โหลดข้อมูลโปรไฟล์ล้มเหลว:", err);
      }
    };

    if (token && email) fetchProfile();
  }, [token, email]);

  // ✅ Logout
  const handleLogout = () => {
    localStorage.clear();
    navigate("/signin");
  };

  // ✅ เปิด File Picker
  const handleImageClick = () => {
    fileInputRef.current.click();
  };

  // ✅ อัปโหลดรูปใหม่
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file)); // แสดงตัวอย่างทันที

    const formData = new FormData();
    formData.append("profile_image", file);

    try {
      const res = await axios.post(
        "http://localhost/worky/public/api/member/update-profile-image",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Upload response:", res.data);

      // ✅ ใช้ res.data.data.image_url (ไม่ใช่ res.data.image_url)
      const newImageUrl = res.data.data.image_url;

      if (newImageUrl) {
        alert("อัปเดตรูปโปรไฟล์สำเร็จ!");
        setProfileImage(newImageUrl);
        setPreview(null);

        // ✅ บันทึกลง localStorage ให้จำรูปไว้หลังรีเฟรช
        localStorage.setItem("profile_image", newImageUrl);
      } else {
        alert("ไม่พบ URL รูปจาก API");
      }
    } catch (err) {
      console.error("อัปโหลดรูปไม่สำเร็จ:", err);
      alert("อัปโหลดไม่สำเร็จ กรุณาลองใหม่");
    }
  };

  return (
    <div className="usersidebar">
      <div className="usersidebar-top">
        <div className="profile-info">
          {/* ✅ รูปโปรไฟล์ */}
          {profileImage ? (
            <img
              src={preview || profileImage}
              alt="User Avatar"
              className="avatar"
              onClick={handleImageClick}
              title="คลิกเพื่อเปลี่ยนรูปโปรไฟล์"
            />
          ) : (
            <div
              className="avatar placeholder"
              onClick={handleImageClick}
              title="คลิกเพื่อเพิ่มรูปโปรไฟล์"
            >
              📷
            </div>
          )}

          {/* ✅ input file แบบซ่อน */}
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: "none" }}
          />

          <h4>
            {user?.firstname} {user?.lastname}
          </h4>
          <p>{user?.nickname}</p>
        </div>

        <ul className="usersidebar-menu">
          <li>
            <Link to="/profile" className="sidebar-link">
              <RxPerson size={22} /> บัญชี
            </Link>
          </li>
          <li>
            <Link to="/orders" className="sidebar-link">
              <RxArchive size={22} /> คำสั่งซื้อ
            </Link>
          </li>
          <li>
            <Link to="/paymenthistory" className="sidebar-link">
              <RxReader size={22} /> ประวัติการสั่งซื้อ
            </Link>
          </li>
        </ul>
      </div>

      <div className="logout" onClick={handleLogout}>
        <FiLogOut size={20} /> Logout
      </div>
    </div>
  );
}
