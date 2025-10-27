import { Link } from "react-router-dom";
import "../../styles/admin/AdminSidebar.css";
import {
  HiOutlineCog6Tooth,
  HiOutlineHome,
  HiOutlineArchiveBox,
} from "react-icons/hi2";
import { RiStore2Line } from "react-icons/ri";
import { LuClipboardList } from "react-icons/lu";
import { FiFileText } from "react-icons/fi";

export default function AdminSidebar({ admin }) {
  return (
    <div className="adminsidebar">
      <div className="adminsidebar-top">
        <div className="profile-info">
          <img
            src="https://cdn-icons-png.flaticon.com/512/1999/1999625.png"
            alt="Admin Avatar"
            className="avatar"
          />
          <h4>
            {admin?.firstname} {admin?.lastname}
          </h4>
          {/* <p>ผู้ดูแลระบบ</p> */}
        </div>

        <ul className="adminsidebar-menu">
          <li>
            <Link to="/admin" className="sidebar-link">
              <HiOutlineHome size={20} /> หน้าแรก
            </Link>
          </li>{" "}
          <li>
            <Link to="/admin/shops" className="sidebar-link">
              <RiStore2Line size={20} /> ร้านค้า
            </Link>
          </li>
          <li>
            <Link to="/admin/orders" className="sidebar-link">
              <LuClipboardList size={20} /> คำสั่งซื้อ
            </Link>
          </li>{" "}
          <li>
            <Link to="/admin/manage-structure" className="sidebar-link">
              <HiOutlineArchiveBox size={20} /> จัดการข้อมูล
            </Link>
          </li>
          <li>
            <Link to="/admin/pending-worksheets" className="sidebar-link">
              <FiFileText size={20} />
              ตรวจสอบ
            </Link>
          </li>
          <li>
            <Link to="/admin/account" className="sidebar-link">
              <HiOutlineCog6Tooth size={20} /> จัดการบัญชี
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
