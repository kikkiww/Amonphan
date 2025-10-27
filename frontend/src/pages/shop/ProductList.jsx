// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import Shopsideber from "../../components/shop/Shopsideber";
// import "../../styles/shop/ProductList.css";
// import { useNavigate } from "react-router-dom";

// const ProductList = () => {
//   const [products, setProducts] = useState([]);
//   const [shop, setShop] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [errMsg, setErrMsg] = useState("");
//   const navigate = useNavigate();

//   const member_email = localStorage.getItem("member_email");
//   const token = localStorage.getItem("token");

//   useEffect(() => {
//     const fetchShop = async () => {
//       try {
//         const res = await axios.get(
//           `http://localhost/worky/public/api/member/my-shop`,
//           {
//             params: { member_email },
//             headers: token ? { Authorization: `Bearer ${token}` } : undefined,
//           }
//         );
//         const payload = res?.data?.data || res?.data || {};
//         setShop(payload);
//       } catch (err) {
//         console.error("โหลดข้อมูลร้านล้มเหลว:", err);
//         setErrMsg("ไม่สามารถโหลดข้อมูลร้านได้");
//       }
//     };
//     fetchShop();
//   }, [member_email, token]);

//   // ✅ โหลดสินค้า
//   useEffect(() => {
//     const fetchProducts = async () => {
//       if (!member_email) {
//         setErrMsg("กรุณาเข้าสู่ระบบก่อน");
//         setLoading(false);
//         return;
//       }

//       try {
//         const res = await axios.get(
//           `http://localhost/worky/public/api/member/my-products`,
//           {
//             params: { member_email },
//             headers: token ? { Authorization: `Bearer ${token}` } : undefined,
//           }
//         );
//         const payload = res?.data?.data || {};
//         setProducts(payload.products || []);
//       } catch (err) {
//         console.error("โหลดสินค้าล้มเหลว:", err);
//         setErrMsg("ไม่สามารถโหลดสินค้าของร้านได้");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchProducts();
//   }, [member_email, token]);

//   if (loading) return <p>กำลังโหลดข้อมูล...</p>;

//   return (
//     <div className="shop-dashboard">
//       <Shopsideber shopName={shop?.shop?.shop_name} />

//       <div className="shop-page" style={{ paddingTop: "80px", flexGrow: 1 }}>
//         {errMsg && <p className="error">{errMsg}</p>}

//         {products.length > 0 ? (
//           <>
//             <div className="header-actions">
//               <h4>สินค้าของฉัน</h4>
//               <button
//                 className="add-btn"
//                 onClick={() => navigate("/shop/AddProduct")}
//               >
//                 + เพิ่มสินค้า
//               </button>
//             </div>

//             <table className="product-table">
//               <thead>
//                 <tr>
//                   <th>สินค้า</th>
//                   <th>ชื่อสินค้า</th>
//                   <th>ราคา</th>
//                   <th>วันเวลาที่อัปโหลด</th>
//                   <th>สถานะ</th>
//                   <th>การจัดการ</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {products.map((p, i) => (
//                   <tr key={i}>
//                     <td>
//                       {p.preview_image ? (
//                         <img
//                           src={`http://localhost/worky/public/uploads/worksheets/${p.preview_image}`}
//                           alt={p.worksheet_name}
//                           className="preview-img"
//                         />
//                       ) : (
//                         <span className="no-img">ไม่มีรูป</span>
//                       )}
//                     </td>
//                     <td>{p.worksheet_name}</td>
//                     <td>{p.price} บาท</td>
//                     <td>{p.upload_at}</td>
//                     <td>{p.status || "รออนุมัติ"}</td>
//                     <td>
//                       <button className="edit-btn">แก้ไข</button>
//                       <button className="delete-btn">ลบ</button>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </>
//         ) : (
//           <div className="empty">
//             <h4>สินค้าของฉัน</h4>
//             <p>ร้านของคุณยังไม่มีสินค้า เพิ่มสินค้าเพื่อเริ่มขายเลย!</p>
//             <button
//               className="add-btn"
//               onClick={() => navigate("/shop/AddProduct")}
//             >
//               + เพิ่มสินค้า
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default ProductList;
// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import Shopsideber from "../../components/shop/Shopsideber";
// import "../../styles/shop/ProductList.css";

// const ShopProductList = () => {
//   const [products, setProducts] = useState([]);
//   const [shop, setShop] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [editModalOpen, setEditModalOpen] = useState(false);
//   const [editProduct, setEditProduct] = useState(null);

//   const token = localStorage.getItem("token");
//   const member_email = localStorage.getItem("member_email");
//   const navigate = useNavigate();

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const shopRes = await axios.get(
//           "http://localhost/worky/public/api/member/my-shop",
//           {
//             params: { member_email },
//             headers: { Authorization: `Bearer ${token}` },
//           }
//         );
//         setShop(shopRes.data.data?.shop);

//         const res = await axios.get(
//           "http://localhost/worky/public/api/member/my-products",
//           {
//             headers: { Authorization: `Bearer ${token}` },
//           }
//         );
//         setProducts(res.data.data.products || []);
//       } catch (err) {
//         console.error("โหลดข้อมูลสินค้าไม่สำเร็จ", err);
//         setError("ไม่สามารถโหลดข้อมูลได้");
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchData();
//   }, [member_email, token]);

//   const openEditModal = (product) => {
//     setEditProduct({ ...product });
//     setEditModalOpen(true);
//   };

//   const closeEditModal = () => {
//     setEditModalOpen(false);
//     setEditProduct(null);
//   };

//   const handleUpdate = async () => {
//     try {
//       await axios.post(
//         "http://localhost/worky/public/api/member/my-products/update",
//         editProduct,
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       alert("อัปเดตข้อมูลสินค้าสำเร็จ!");
//       closeEditModal();
//       window.location.reload();
//     } catch (err) {
//       console.error("อัปเดตสินค้าไม่สำเร็จ:", err);
//       alert("เกิดข้อผิดพลาดในการอัปเดตสินค้า");
//     }
//   };

//   const handleToggle = async (worksheet_id, isActive) => {
//     try {
//       await axios.post(
//         "http://localhost/worky/public/api/member/my-products/toggle",
//         { worksheet_id, is_active: isActive ? 1 : 0 },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       alert(isActive ? "เปิดการขายสินค้าแล้ว" : "ปิดการขายสินค้าแล้ว");
//       window.location.reload();
//     } catch (err) {
//       console.error("อัปเดตสถานะไม่สำเร็จ:", err);
//       alert("เกิดข้อผิดพลาดในการอัปเดตสถานะสินค้า");
//     }
//   };

//   if (loading) return <p>กำลังโหลดข้อมูล...</p>;
//   if (error) return <p className="error">{error}</p>;

//   return (
//     <div className="shop-dashboard">
//       <Shopsideber shopName={shop?.shop_name} />

//       <div className="shop-page" style={{ paddingTop: "80px", flexGrow: 1 }}>
//         <div className="header-actions">
//           <h4>สินค้าของฉัน</h4>
//           <button
//             className="add-btn"
//             onClick={() => navigate("/shop/AddProduct")}
//           >
//             + เพิ่มสินค้า
//           </button>
//         </div>

//         {products.length > 0 ? (
//           <table className="product-table">
//             <thead>
//               <tr>
//                 <th>รูปภาพ</th>
//                 <th>ชื่อสินค้า</th>
//                 <th>ราคา</th>
//                 <th>วันที่อัปโหลด</th>
//                 <th>สถานะขาย</th>
//                 <th>การจัดการ</th>
//               </tr>
//             </thead>
//             <tbody>
//               {products.map((p, i) => (
//                 <tr key={i}>
//                   <td>
//                     {p.preview_image ? (
//                       <img
//                         src={`http://localhost/worky/public/uploads/worksheets/${p.preview_image}`}
//                         alt={p.worksheet_name}
//                         className="preview-img"
//                       />
//                     ) : (
//                       "-"
//                     )}
//                   </td>
//                   <td>{p.worksheet_name}</td>
//                   <td>{p.price} บาท</td>
//                   <td>
//                     {new Date(p.upload_at).toLocaleDateString("en-GB", {
//                       day: "2-digit",
//                       month: "2-digit",
//                       year: "numeric",
//                     })}
//                   </td>
//                   <td>
//                     <span
//                       className={`status-badge ${
//                         p.is_active ? "active" : "inactive"
//                       }`}
//                     >
//                       {p.is_active ? "ขายอยู่" : "ปิดการขาย"}
//                     </span>
//                   </td>
//                   <td>
//                     <button
//                       className="edit-btn"
//                       onClick={() => openEditModal(p)}
//                     >
//                       แก้ไข
//                     </button>
//                     <button
//                       className={`toggle-btn ${p.is_active ? "off" : "on"}`}
//                       onClick={() => handleToggle(p.worksheet_id, !p.is_active)}
//                     >
//                       {p.is_active ? "ปิดการขาย" : "เปิดการขาย"}
//                     </button>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         ) : (
//           <p>ยังไม่มีสินค้าในร้านของคุณ</p>
//         )}
//       </div>

//       {editModalOpen && editProduct && (
//         <div className="modal-overlay">
//           <div className="modal-content">
//             <h3>แก้ไขสินค้า</h3>
//             <label>ชื่อสินค้า</label>
//             <input
//               type="text"
//               value={editProduct.worksheet_name}
//               onChange={(e) =>
//                 setEditProduct({
//                   ...editProduct,
//                   worksheet_name: e.target.value,
//                 })
//               }
//             />
//             <label>ราคา (บาท)</label>
//             <input
//               type="number"
//               value={editProduct.price}
//               onChange={(e) =>
//                 setEditProduct({
//                   ...editProduct,
//                   price: e.target.value,
//                 })
//               }
//             />
//             <div className="modal-actions">
//               <button className="save-btn" onClick={handleUpdate}>
//                 บันทึก
//               </button>
//               <button className="cancel-btn" onClick={closeEditModal}>
//                 ยกเลิก
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default ShopProductList;
import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import Shopsideber from "../../components/shop/Shopsideber";
import "../../styles/shop/ProductList.css";
import { useNavigate } from "react-router-dom";

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);

  const navigate = useNavigate();
  const member_email = localStorage.getItem("member_email");
  const token = localStorage.getItem("token");

  // ✅ โหลดข้อมูลร้าน
  useEffect(() => {
    const fetchShop = async () => {
      try {
        const res = await axios.get(
          `http://localhost/worky/public/api/member/my-shop`,
          {
            params: { member_email },
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );
        setShop(res?.data?.data || {});
      } catch (err) {
        console.error("โหลดข้อมูลร้านล้มเหลว:", err);
        setErrMsg("ไม่สามารถโหลดข้อมูลร้านได้");
      }
    };
    fetchShop();
  }, [member_email, token]);

  // ✅ โหลดสินค้า
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(
          `http://localhost/worky/public/api/member/my-products`,
          {
            params: { member_email },
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );
        setProducts(res?.data?.data?.products || []);
      } catch (err) {
        console.error("โหลดสินค้าล้มเหลว:", err);
        setErrMsg("ไม่สามารถโหลดสินค้าของร้านได้");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [member_email, token]);

  // ✅ โหลดระดับชั้น
  useEffect(() => {
    const fetchGrades = async () => {
      try {
        const res = await axios.get(
          "http://localhost/worky/public/api/home/grades",
          { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
        );

        const list = res.data.data || [];
        setGrades(list);
      } catch (err) {
        console.error("โหลดระดับชั้นล้มเหลว:", err);
      }
    };
    fetchGrades();
  }, [token]);

  // ✅ โหลดรายวิชา
  useEffect(() => {
    const gradeId = editProduct?.grade_id;
    if (!gradeId) {
      setSubjects([]);
      return;
    }
    const fetchSubjects = async () => {
      try {
        const res = await axios.get(
          `http://localhost/worky/public/api/home/subject?grade_id=${gradeId}`,
          { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
        );
        const list = res.data.data?.subjects || res.data.data || [];
        setSubjects(list);
      } catch (err) {
        console.error("โหลดรายวิชาล้มเหลว:", err);
      }
    };
    fetchSubjects();
  }, [editProduct?.grade_id, token]);

  // ✅ โหลดหัวข้อ
  useEffect(() => {
    const subjectId = editProduct?.subject_id;
    if (!subjectId) {
      setTopics([]);
      return;
    }

    const fetchTopics = async () => {
      try {
        const res = await axios.get(
          `http://localhost/worky/public/api/home/topic?subject_id=${subjectId}`,
          { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
        );
        const list = res.data.data?.topics || res.data.data || [];
        setTopics(list);
      } catch (err) {
        console.error("โหลดหัวข้อล้มเหลว:", err);
      }
    };
    fetchTopics();
  }, [editProduct?.subject_id, token]);

  // ✅ เปิด modal
  const openEditModal = (product) => {
    setEditProduct({ ...product });
    setEditModalOpen(true);
  };

  // ✅ ปิด modal
  const closeEditModal = () => {
    setEditModalOpen(false);
    setEditProduct(null);
  };

  // ✅ บันทึกการแก้ไข
  const handleUpdate = async () => {
    try {
      const payload = {
        worksheet_id: editProduct.worksheet_id,
        worksheet_name: editProduct.worksheet_name,
        price: parseInt(editProduct.price),
        grade_id: parseInt(editProduct.grade_id),
        subject_id: parseInt(editProduct.subject_id),
        topic_id: parseInt(editProduct.topic_id),
      };

      await axios.post(
        "http://localhost/worky/public/api/member/my-products/update",
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Swal.fire({
        title: "อัปเดตสำเร็จ!",
        text: "ข้อมูลสินค้าถูกบันทึกเรียบร้อยแล้ว",
        icon: "success",
        confirmButtonText: "ตกลง",
        confirmButtonColor: "#3085d6",
      });

      closeEditModal();
      setProducts((prev) =>
        prev.map((p) =>
          p.worksheet_id === editProduct.worksheet_id ? { ...p, ...payload } : p
        )
      );
    } catch (err) {
      console.error("อัปเดตสินค้าไม่สำเร็จ:", err);
      Swal.fire({
        title: "เกิดข้อผิดพลาด!",
        text: "ไม่สามารถอัปเดตสินค้าได้ กรุณาลองใหม่อีกครั้ง",
        icon: "error",
        confirmButtonText: "ปิด",
        confirmButtonColor: "#d33",
      });
    }
  };

  // ✅ เปลี่ยนสถานะเปิด/ปิดการขาย
  const handleToggle = async (worksheet_id, newStatus) => {
    try {
      await axios.post(
        "http://localhost/worky/public/api/member/my-products/toggle",
        { worksheet_id, is_active: newStatus ? 1 : 0 },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setProducts((prev) =>
        prev.map((p) =>
          p.worksheet_id === worksheet_id
            ? { ...p, is_active: newStatus ? 1 : 0 }
            : p
        )
      );

      Swal.fire({
        title: newStatus ? "เปิดการขายสำเร็จ!" : "ปิดการขายแล้ว",
        text: newStatus
          ? "สินค้าของคุณพร้อมขายแล้ว"
          : "สินค้าของคุณถูกปิดการขายชั่วคราว",
        icon: "info",
        confirmButtonText: "ตกลง",
        confirmButtonColor: "#3085d6",
      });
    } catch (err) {
      console.error("อัปเดตสถานะไม่สำเร็จ:", err);
      Swal.fire({
        title: "เกิดข้อผิดพลาด!",
        text: "ไม่สามารถอัปเดตสถานะสินค้าได้",
        icon: "error",
        confirmButtonText: "ปิด",
        confirmButtonColor: "#d33",
      });
    }
  };

  // ✅ แสดงสถานะสินค้า
  const getStatusLabel = (p) => {
    if (p.is_active === 0) return { text: "ปิดการขาย", color: "inactive" };
    if (p.status === "approved")
      return { text: "อนุมัติแล้ว", color: "approved" };
    if (p.status === "pending") return { text: "รออนุมัติ", color: "pending" };
    if (p.status === "rejected")
      return { text: "ไม่ผ่านการอนุมัติ", color: "rejected" };
    return { text: "ไม่ทราบสถานะ", color: "unknown" };
  };

  if (loading) return <p>กำลังโหลดข้อมูล...</p>;

  return (
    <div className="shop-dashboard">
      <Shopsideber shopName={shop?.shop?.shop_name} />
      <div className="shop-page" style={{ paddingTop: "50px", flexGrow: 1 }}>
        {errMsg && <p className="error">{errMsg}</p>}

        <div className="header-actions">
          <h4>สินค้าของฉัน</h4>
          <button
            className="add-btn"
            onClick={() => navigate("/shop/AddProduct")}
          >
            + เพิ่มสินค้า
          </button>
        </div>

        {products.length > 0 ? (
          <table className="product-table">
            <thead>
              <tr>
                <th>สินค้า</th>
                <th>ชื่อสินค้า</th>
                <th>ราคา</th>
                <th>วันเวลาที่อัปโหลด</th>
                <th>สถานะ</th>
                <th>การจัดการ</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p, i) => {
                const status = getStatusLabel(p);
                const isApproved = p.status === "approved";
                const isActive = p.is_active === 1;

                return (
                  <tr key={i}>
                    <td>
                      {p.preview_image ? (
                        <img
                          src={`http://localhost/worky/public/uploads/worksheets/${p.preview_image}`}
                          alt={p.worksheet_name}
                          className="preview-img"
                        />
                      ) : (
                        <span className="no-img">ไม่มีรูป</span>
                      )}
                    </td>
                    <td>{p.worksheet_name}</td>
                    <td>{p.price} บาท</td>
                    <td>
                      {(() => {
                        const uploadDate = new Date(p.upload_at);
                        const dateOptions = {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        };
                        const timeOptions = {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false,
                        };
                        return `${uploadDate.toLocaleDateString(
                          "en-GB",
                          dateOptions
                        )} ${uploadDate.toLocaleTimeString(
                          "en-GB",
                          timeOptions
                        )}`;
                      })()}
                    </td>
                    <td>
                      <span className={`status-badge ${status.color}`}>
                        {status.text}
                      </span>
                    </td>
                    <td>
                      <button
                        className="edit-btn"
                        onClick={() => openEditModal(p)}
                      >
                        แก้ไข
                      </button>

                      <button
                        className={`toggle-btn ${isActive ? "off" : "on"}`}
                        disabled={!isApproved}
                        onClick={() => {
                          if (!isApproved) {
                            Swal.fire({
                              title: "ไม่สามารถเปลี่ยนสถานะได้",
                              text: "สามารถปิดการขายได้เฉพาะสินค้าที่อนุมัติแล้วเท่านั้น",
                              icon: "warning",
                              confirmButtonText: "เข้าใจแล้ว",
                              confirmButtonColor: "#f0ad4e",
                            });
                            return;
                          }
                          handleToggle(p.worksheet_id, !isActive);
                        }}
                      >
                        {!isApproved
                          ? "รออนุมัติ"
                          : isActive
                          ? "ปิดการขาย"
                          : "เปิดการขาย"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="empty">
            <h4>สินค้าของฉัน</h4>
            <p>ร้านของคุณยังไม่มีสินค้า เพิ่มสินค้าเพื่อเริ่มขายเลย!</p>
            <button
              className="add-btn"
              onClick={() => navigate("/shop/AddProduct")}
            >
              + เพิ่มสินค้า
            </button>
          </div>
        )}
      </div>

      {/* Modal แก้ไขสินค้า */}
      {editModalOpen && editProduct && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>แก้ไขสินค้า</h3>

            <label>ชื่อสินค้า</label>
            <input
              type="text"
              value={editProduct.worksheet_name || ""}
              onChange={(e) =>
                setEditProduct({
                  ...editProduct,
                  worksheet_name: e.target.value,
                })
              }
            />

            <label>ราคา (บาท)</label>
            <input
              type="number"
              value={editProduct.price || 0}
              onChange={(e) =>
                setEditProduct({
                  ...editProduct,
                  price: e.target.value,
                })
              }
            />

            <label>ระดับชั้น</label>
            <select
              value={String(editProduct.grade_id || "")}
              onChange={(e) => {
                const newGradeId = e.target.value;
                setEditProduct({
                  ...editProduct,
                  grade_id: newGradeId,
                  subject_id: "",
                  topic_id: "",
                });
              }}
            >
              {grades.length === 0 ? (
                <option key="no-grade" disabled>
                  ⚠️ ไม่มีข้อมูลระดับชั้น
                </option>
              ) : (
                <>
                  <option key="default" value="">
                    เลือกระดับชั้น
                  </option>
                  {grades.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </>
              )}
            </select>

            <label>วิชา</label>
            <select
              value={editProduct.subject_id || ""}
              onChange={(e) => {
                const newSubjectId = e.target.value;
                setEditProduct({
                  ...editProduct,
                  subject_id: newSubjectId,
                  topic_id: "",
                });
              }}
              disabled={!editProduct.grade_id}
            >
              <option value="">เลือกวิชา</option>
              {subjects.map((s) => (
                <option key={s.subject_id} value={s.subject_id}>
                  {s.subject_name}
                </option>
              ))}
            </select>

            <label>หัวข้อ</label>
            <select
              value={editProduct.topic_id || ""}
              onChange={(e) =>
                setEditProduct({
                  ...editProduct,
                  topic_id: e.target.value,
                })
              }
              disabled={!editProduct.subject_id}
            >
              <option value="">เลือกหัวข้อ</option>
              {topics.map((t) => (
                <option key={t.topic_id} value={t.topic_id}>
                  {t.topic_name}
                </option>
              ))}
            </select>

            <div className="modal-actions">
              <button className="save-btn" onClick={handleUpdate}>
                บันทึก
              </button>

              <button className="cancel-btn" onClick={closeEditModal}>
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductList;
