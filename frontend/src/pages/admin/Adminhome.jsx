// import { useEffect, useState } from "react";
// import axios from "axios";
// import {
//   BarChart,
//   Bar,
//   CartesianGrid,
//   XAxis,
//   YAxis,
//   Tooltip,
//   ResponsiveContainer,
//   ReferenceLine,
//   Line,
// } from "recharts";
// import AdminNavbar from "../../components/admin/NavberAd";
// import AdminSidebar from "../../components/admin/SideberAd";
// import "../../styles/admin/Adminhome.css";

// export default function AdminHome() {
//   const [summary, setSummary] = useState(null);
//   const [chartData, setChartData] = useState([]);
//   const [averageValue, setAverageValue] = useState(0);
//   const [period, setPeriod] = useState("7d");
//   const [metric, setMetric] = useState("total_orders");
//   const [loading, setLoading] = useState(true);

//   const token = localStorage.getItem("token");

//   useEffect(() => {
//     const fetchDashboard = async () => {
//       try {
//         const res = await axios.get(
//           "http://localhost/worky/public/api/admin/dashboard",
//           {
//             headers: token ? { Authorization: `Bearer ${token}` } : undefined,
//           }
//         );
//         if (res.data.status === "success") setSummary(res.data.data);

//         const chartRes = await axios.get(
//           `http://localhost/worky/public/api/admin/dashboard/chart?period=${period}`,
//           {
//             headers: token ? { Authorization: `Bearer ${token}` } : undefined,
//           }
//         );

//         const data = chartRes.data.data || [];
//         setChartData(data);

//         const avg =
//           data.length > 0
//             ? data.reduce((sum, d) => sum + d[metric], 0) / data.length
//             : 0;
//         setAverageValue(avg);
//       } catch (err) {
//         console.error("โหลดข้อมูล Dashboard ล้มเหลว:", err);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchDashboard();
//   }, [token, period, metric]);

//   if (loading) return <p>กำลังโหลด...</p>;

//   return (
//     <div className="admin-dashboard">
//       {/* <AdminNavbar /> */}
//       <AdminSidebar />

//       <div className="admin-page" style={{ paddingTop: "80px" }}>
//         <h4 className="dashboard-title">ภาพรวมระบบ</h4>

//         {summary && (
//           <div className="summary-cards">
//             <div className="summary-card orange">
//               <h5>ยอดคำสั่งซื้อทั้งหมด</h5>
//               <p className="value">{summary.total_orders}</p>
//             </div>
//             <div className="summary-card purple">
//               <h5>ร้านค้าทั้งหมด</h5>
//               <p className="value">{summary.total_shops}</p>
//             </div>
//             <div className="summary-card green">
//               <h5>คำสั่งซื้อที่ดำเนินการอยู่</h5>
//               <p className="value">{summary.pending_orders}</p>
//             </div>
//             <div className="summary-card blue">
//               <h5>คำสั่งซื้อที่เสร็จสมบูรณ์</h5>
//               <p className="value">{summary.completed_orders}</p>
//             </div>
//           </div>
//         )}

//         <div className="chart-section">
//           <div className="chart-header">
//             <h5>
//               สถิติย้อนหลัง{" "}
//               {period === "7d"
//                 ? "7 วัน"
//                 : period === "1m"
//                 ? "1 เดือน"
//                 : period === "6m"
//                 ? "6 เดือน"
//                 : "1 ปี"}
//             </h5>

//             <div className="chart-controls">
//               <div className="period-selector">
//                 {["7d", "1m", "6m", "1y"].map((p) => (
//                   <button
//                     key={p}
//                     onClick={() => setPeriod(p)}
//                     className={period === p ? "active" : ""}
//                   >
//                     {p === "7d"
//                       ? "7 วัน"
//                       : p === "1m"
//                       ? "1 เดือน"
//                       : p === "6m"
//                       ? "6 เดือน"
//                       : "1 ปี"}
//                   </button>
//                 ))}
//               </div>

//               <div className="metric-selector">
//                 <button
//                   onClick={() => setMetric("total_orders")}
//                   className={metric === "total_orders" ? "active" : ""}
//                 >
//                   จำนวนคำสั่งซื้อ
//                 </button>
//                 <button
//                   onClick={() => setMetric("total_sales")}
//                   className={metric === "total_sales" ? "active" : ""}
//                 >
//                   ยอดขายรวม (บาท)
//                 </button>
//               </div>
//             </div>
//           </div>

//           <ResponsiveContainer width="100%" height={350}>
//             <BarChart
//               data={chartData}
//               margin={{ top: 30, right: 20, left: 0, bottom: 10 }}
//             >
//               <CartesianGrid strokeDasharray="3 3" stroke="#eaeaea" />
//               <XAxis dataKey="date" />
//               <YAxis />
//               <Tooltip
//                 formatter={(value) =>
//                   metric === "total_sales"
//                     ? `${value.toLocaleString()} บาท`
//                     : `${value} รายการ`
//                 }
//               />
//               <Bar
//                 dataKey={metric}
//                 fill={metric === "total_sales" ? "#2ecc71" : "#4a90e2"}
//                 radius={[4, 4, 0, 0]}
//               />
//               <ReferenceLine
//                 y={averageValue}
//                 stroke="#ff4d4f"
//                 strokeDasharray="4 4"
//                 label={{
//                   value:
//                     metric === "total_sales"
//                       ? `Avg ฿${averageValue.toFixed(2)}`
//                       : `Avg ${averageValue.toFixed(0)} Orders`,
//                   position: "top",
//                   fill: "#ff4d4f",
//                   fontSize: 12,
//                 }}
//               />
//               <Line
//                 type="monotone"
//                 dataKey={metric}
//                 stroke="#16a085"
//                 strokeWidth={2}
//                 dot={{ r: 3 }}
//               />
//             </BarChart>
//           </ResponsiveContainer>
//         </div>
//       </div>
//     </div>
//   );
// }
import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Line,
} from "recharts";
import AdminSidebar from "../../components/admin/SideberAd";
import "../../styles/admin/Adminhome.css";

export default function AdminHome() {
  const [activeTab, setActiveTab] = useState("system"); // system | admin
  const [summarySystem, setSummarySystem] = useState(null);
  const [summaryAdmin, setSummaryAdmin] = useState(null);
  const [averageValue, setAverageValue] = useState(0);
  const [period, setPeriod] = useState("7d");
  const [metric, setMetric] = useState("total_orders");
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");
  const [chartSystemData, setChartSystemData] = useState([]);
  const [chartAdminData, setChartAdminData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const headers = token
          ? { Authorization: `Bearer ${token}` }
          : undefined;

        if (activeTab === "system") {
          // ✅ Dashboard ของระบบทั้งหมด
          const sysRes = await axios.get(
            "http://localhost/worky/public/api/admin/dashboard",
            { headers }
          );
          if (sysRes.data.status === "success") {
            setSummarySystem(sysRes.data.data);
          }

          // ✅ กราฟของระบบทั้งหมด
          const sysChartRes = await axios.get(
            `http://localhost/worky/public/api/admin/dashboard/chart?period=${period}`,
            { headers }
          );
          const sysChartData = sysChartRes.data.data || [];
          setChartSystemData(sysChartData);

          // ✅ คำนวณค่าเฉลี่ย
          const avg =
            sysChartData.length > 0
              ? sysChartData.reduce((sum, d) => sum + d[metric], 0) /
                sysChartData.length
              : 0;
          setAverageValue(avg);
        } else if (activeTab === "admin") {
          // ✅ Dashboard ของร้านแอดมิน
          const adminRes = await axios.get(
            "http://localhost/worky/public/api/admin/dashboard/summary",
            { headers }
          );
          if (adminRes.data.success) setSummaryAdmin(adminRes.data.data);

          // ✅ กราฟของร้านแอดมิน
          const chartRes = await axios.get(
            `http://localhost/worky/public/api/admin/dashboard/chart-admin?period=${period}`,
            { headers }
          );
          const data = chartRes.data.data || [];
          setChartAdminData(data);

          // ✅ คำนวณค่าเฉลี่ย
          const avg =
            data.length > 0
              ? data.reduce((sum, d) => sum + d[metric], 0) / data.length
              : 0;
          setAverageValue(avg);
        }
      } catch (err) {
        console.error("โหลดข้อมูล Dashboard ล้มเหลว:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeTab, period, metric, token]);

  if (loading) return <p>กำลังโหลด...</p>;

  const chartData = activeTab === "system" ? chartSystemData : chartAdminData;

  return (
    <div className="admin-dashboard">
      <AdminSidebar />

      <div
        className={`admin-page fade-${activeTab}`}
        style={{ paddingTop: "80px" }}
      >
        {/* ✅ ปุ่มสลับแท็บ และหัวข้ออยู่ตรงนี้ (อยู่นอกเงื่อนไข) */}
        <div className="dashboard-header">
          <h4 className="dashboard-title">
            {activeTab === "system"
              ? "ภาพรวมระบบทั้งหมด"
              : "รายงานร้านแอดมิน (Worky Official)"}
          </h4>

          <div className="dashboard-tabs">
            <button
              className={activeTab === "system" ? "active" : ""}
              onClick={() => setActiveTab("system")}
            >
              ภาพรวมระบบ
            </button>
            <button
              className={activeTab === "admin" ? "active" : ""}
              onClick={() => setActiveTab("admin")}
            >
              รายงานร้านแอดมิน
            </button>
          </div>
        </div>

        {/* ✅ ภาพรวมระบบ */}
        {activeTab === "system" && summarySystem && (
          <div className="summary-cards">
            <div className="summary-card orange">
              <h5>ยอดคำสั่งซื้อทั้งหมด</h5>
              <p className="value">{summarySystem.total_orders}</p>
            </div>
            <div className="summary-card purple">
              <h5>ร้านค้าทั้งหมด</h5>
              <p className="value">{summarySystem.total_shops}</p>
            </div>
            <div className="summary-card green">
              <h5>คำสั่งซื้อที่ดำเนินการอยู่</h5>
              <p className="value">{summarySystem.pending_orders}</p>
            </div>
            <div className="summary-card blue">
              <h5>คำสั่งซื้อที่เสร็จสมบูรณ์</h5>
              <p className="value">{summarySystem.completed_orders}</p>
            </div>
          </div>
        )}

        {/* ✅ รายงานร้านแอดมิน */}
        {activeTab === "admin" && summaryAdmin && (
          <div className="summary-cards">
            <div className="summary-card teal">
              <h5>ยอดขายรวมทั้งหมด</h5>
              <p className="value">
                {summaryAdmin.total_sales.toLocaleString()} บาท
              </p>
            </div>
            <div className="summary-card green">
              <h5>รายได้วันนี้</h5>
              <p className="value">
                {summaryAdmin.today_sales.toLocaleString()} บาท
              </p>
            </div>
            <div className="summary-card blue">
              <h5>คำสั่งซื้อทั้งหมด</h5>
              <p className="value">{summaryAdmin.total_orders}</p>
            </div>
            <div className="summary-card purple">
              <h5>จำนวนสินค้าในร้าน</h5>
              <p className="value">{summaryAdmin.total_products}</p>
            </div>
          </div>
        )}

        {/* ✅ ส่วนกราฟ */}
        <div className="chart-section">
          <div className="chart-header">
            <h5>
              {activeTab === "system"
                ? "กราฟภาพรวมระบบย้อนหลัง"
                : "กราฟยอดขายร้านแอดมินย้อนหลัง"}{" "}
              {period === "7d"
                ? "7 วัน"
                : period === "1m"
                ? "1 เดือน"
                : period === "6m"
                ? "6 เดือน"
                : "1 ปี"}
            </h5>

            <div className="chart-controls">
              <div className="period-selector">
                {["7d", "1m", "6m", "1y"].map((p) => (
                  <button
                    key={p}
                    onClick={() => setPeriod(p)}
                    className={period === p ? "active" : ""}
                  >
                    {p === "7d"
                      ? "7 วัน"
                      : p === "1m"
                      ? "1 เดือน"
                      : p === "6m"
                      ? "6 เดือน"
                      : "1 ปี"}
                  </button>
                ))}
              </div>

              <div className="metric-selector">
                <button
                  onClick={() => setMetric("total_orders")}
                  className={metric === "total_orders" ? "active" : ""}
                >
                  จำนวนคำสั่งซื้อ
                </button>
                <button
                  onClick={() => setMetric("total_sales")}
                  className={metric === "total_sales" ? "active" : ""}
                >
                  ยอดขายรวม (บาท)
                </button>
              </div>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={350}>
            <BarChart
              data={chartData}
              margin={{ top: 30, right: 20, left: 0, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#eaeaea" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip
                formatter={(value) =>
                  metric === "total_sales"
                    ? `${value.toLocaleString()} บาท`
                    : `${value} รายการ`
                }
              />
              <Bar
                dataKey={metric}
                fill={metric === "total_sales" ? "#2ecc71" : "#4a90e2"}
                radius={[4, 4, 0, 0]}
              />
              <ReferenceLine
                y={averageValue}
                stroke="#ff4d4f"
                strokeDasharray="4 4"
                label={{
                  value:
                    metric === "total_sales"
                      ? `Avg ฿${averageValue.toFixed(2)}`
                      : `Avg ${averageValue.toFixed(0)} Orders`,
                  position: "top",
                  fill: "#ff4d4f",
                  fontSize: 12,
                }}
              />
              <Line
                type="monotone"
                dataKey={metric}
                stroke="#16a085"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
