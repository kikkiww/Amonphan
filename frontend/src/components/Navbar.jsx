import { useState, useEffect } from "react";
import "../styles/Navbar.css";
import { Link, useNavigate } from "react-router-dom";
import { FaRegUser, FaRegHeart } from "react-icons/fa6";
import { RiStore2Line } from "react-icons/ri";
import { PiShoppingCartSimpleBold } from "react-icons/pi";

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const isLoggedIn = !!token;
  const role = localStorage.getItem("role");

  const [searchTerm, setSearchTerm] = useState("");
  const [username, setUsername] = useState("");

  useEffect(() => {
    if (isLoggedIn && role === "member") {
      const storedName = localStorage.getItem("username");
      if (storedName) {
        setUsername(storedName);
      }
    }
  }, [isLoggedIn, role]);

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (searchTerm.trim()) {
        navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
      }
    }
  };

  // if (role !== "member") return null;

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <div
          className="logo"
          onClick={() => navigate("/")}
          style={{ cursor: "pointer" }}
        >
          Worky
        </div>
      </div>

      <input
        type="text"
        placeholder="ค้นหาใบงาน"
        className="search"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onKeyDown={handleSearchKeyDown}
      />

      <div className="actions">
        {/* รายการโปรด */}
        <div
          onClick={() => navigate("/favorites")}
          style={{ cursor: "pointer" }}
        >
          <FaRegHeart size={25} color="black" />
        </div>

        {isLoggedIn && role === "member" && (
          <>
            {/* ร้านค้า */}
            <div
              onClick={() => navigate("/shop")}
              style={{ cursor: "pointer" }}
            >
              <RiStore2Line size={25} color="black" />
            </div>

            {/* โปรไฟล์ */}
            <div
              onClick={() => navigate("/profile")}
              style={{
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 8px",
                borderRadius: "60px",
              }}
              className="profile-entry"
            >
              <FaRegUser size={23} color="black" />
              <span className="nav-username">{username || "ผู้ใช้"}</span>
            </div>
          </>
        )}

        {/* รถเข็น */}
        <div onClick={() => navigate("/cart")} style={{ cursor: "pointer" }}>
          <PiShoppingCartSimpleBold size={25} color="black" />
        </div>

        {/* ปุ่มเข้าสู่ระบบ */}
        {!isLoggedIn && <Link to="/signin">Sign in</Link>}
      </div>
    </nav>
  );
}
// import { useState, useEffect } from "react";
// import "../styles/Navbar.css";
// import { Link, useNavigate } from "react-router-dom";
// import { FaRegUser, FaRegHeart } from "react-icons/fa6";
// import { RiStore2Line } from "react-icons/ri";
// import { PiShoppingCartSimpleBold } from "react-icons/pi";

// export default function Navbar() {
//   const navigate = useNavigate();
//   const token = localStorage.getItem("token");
//   const isLoggedIn = !!token;
//   const role = localStorage.getItem("role");

//   const [searchTerm, setSearchTerm] = useState("");
//   const [username, setUsername] = useState("");

//   useEffect(() => {
//     if (isLoggedIn && role === "member") {
//       const storedName = localStorage.getItem("username");
//       if (storedName) setUsername(storedName);
//     }
//   }, [isLoggedIn, role]);

//   const handleSearchKeyDown = (e) => {
//     if (e.key === "Enter") {
//       e.preventDefault();
//       if (searchTerm.trim()) {
//         navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
//       }
//     }
//   };

//   // ❌ ลบเงื่อนไขนี้ออก (มันทำให้ Navbar หาย)
//   // if (role !== "member") return null;

//   return (
//     <nav className="navbar">
//       <div className="navbar-left">
//         <div
//           className="logo"
//           onClick={() => navigate("/")}
//           style={{ cursor: "pointer" }}
//         >
//           Worky
//         </div>
//       </div>

//       <input
//         type="text"
//         placeholder="ค้นหาใบงาน"
//         className="search"
//         value={searchTerm}
//         onChange={(e) => setSearchTerm(e.target.value)}
//         onKeyDown={handleSearchKeyDown}
//       />

//       <div className="actions">
//         {/* รายการโปรด */}
//         <div
//           onClick={() => navigate("/favorites")}
//           style={{ cursor: "pointer" }}
//         >
//           <FaRegHeart size={25} color="black" />
//         </div>

//         {/* รถเข็น */}
//         <div onClick={() => navigate("/cart")} style={{ cursor: "pointer" }}>
//           <PiShoppingCartSimpleBold size={25} color="black" />
//         </div>

//         {isLoggedIn ? (
//           <>
//             {/* ร้านค้า */}
//             <div
//               onClick={() => navigate("/shop")}
//               style={{ cursor: "pointer" }}
//             >
//               <RiStore2Line size={25} color="black" />
//             </div>

//             {/* โปรไฟล์ */}
//             <div
//               onClick={() => navigate("/profile")}
//               style={{
//                 cursor: "pointer",
//                 display: "flex",
//                 alignItems: "center",
//                 gap: "6px",
//                 padding: "6px 8px",
//                 borderRadius: "60px",
//               }}
//               className="profile-entry"
//             >
//               <FaRegUser size={23} color="black" />
//               <span className="nav-username">{username || "ผู้ใช้"}</span>
//             </div>
//           </>
//         ) : (
//           // ปุ่มเข้าสู่ระบบ
//           <Link to="/signin" className="login-btn">
//             Sign in
//           </Link>
//         )}
//       </div>
//     </nav>
//   );
// }
