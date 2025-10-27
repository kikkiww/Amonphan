// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import Shopsideber from "../../components/shop/Shopsideber";
// import { useNavigate } from "react-router-dom";
// import "../../styles/ShopDashboard.css";

// const ShopDashboard = () => {
//   const [dashboard, setDashboard] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [errMsg, setErrMsg] = useState("");
//   const navigate = useNavigate();
//   const member_email = localStorage.getItem("member_email");
//   const token = localStorage.getItem("token");

//   useEffect(() => {
//     const fetchDashboard = async () => {
//       if (!member_email) {
//         setErrMsg("กรุณาเข้าสู่ระบบก่อน");
//         setLoading(false);
//         return;
//       }

//       try {
//         const res = await axios.get(
//           `http://localhost/worky/public/api/member/my-shop`,
//           {
//             params: { member_email },
//             headers: token ? { Authorization: `Bearer ${token}` } : undefined,
//           }
//         );

//         const payload = res?.data?.data || res?.data || {};
//         setDashboard(payload);
//       } catch (err) {
//         console.error("โหลดข้อมูลร้านล้มเหลว:", err);
//         setErrMsg("ไม่สามารถโหลดข้อมูลร้านได้");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchDashboard();
//   }, [member_email, token]);

//   if (loading) return <p>กำลังโหลดข้อมูล...</p>;

//   if (errMsg) {
//     return (
//       <div style={{ color: "crimson" }}>
//         <p>{errMsg}</p>
//         {!member_email && (
//           <button onClick={() => navigate("/signin")}>ไปหน้าเข้าสู่ระบบ</button>
//         )}
//       </div>
//     );
//   }

//   return (
//     <div className="shop-dashboard">
//       <Shopsideber shopName={dashboard?.shop?.shop_name} />
//       <div className="shop-page" style={{ paddingTop: "80px", flexGrow: 1 }}>
//         <h4 style={{ color: "black" }}>รายงานยอดขาย</h4>

//         {Array.isArray(dashboard.worksheets) &&
//         dashboard.worksheets.length > 0 ? (
//           <ul>
//             {dashboard.worksheets.map((ws) => (
//               <li key={ws.id || ws.worksheet_id}>
//                 {ws.title ||
//                   ws.name ||
//                   `Worksheet #${ws.id || ws.worksheet_id}`}
//               </li>
//             ))}
//           </ul>
//         ) : (
//           <p>ยังไม่มีข้อมูล</p>
//         )}
//       </div>
//     </div>
//   );
// };

// export default ShopDashboard;
import React, { useEffect, useState } from "react";
import axios from "axios";
import Shopsideber from "../../components/shop/Shopsideber";
import "../../styles/ShopDashboard.css";
import {
  BarChart,
  Bar,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

const ShopDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [averageSales, setAverageSales] = useState(0);
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");
  const [period, setPeriod] = useState("7d");

  const token = localStorage.getItem("token");
  const member_email = localStorage.getItem("member_email");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const shopRes = await axios.get(
          "http://localhost/worky/public/api/member/my-shop",
          {
            params: { member_email },
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );
        setShop(shopRes.data.data || {});

        const summaryRes = await axios.get(
          "http://localhost/worky/public/api/shop/dashboard/summary",
          { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
        );
        setSummary(summaryRes.data.data);

        const chartRes = await axios.get(
          `http://localhost/worky/public/api/shop/dashboard/chart?period=${period}`,
          { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
        );

        const rawData = chartRes.data.data || [];
        const formatted = rawData.map((item) => ({
          date: item.date,
          total_sales: item.total_sales,
        }));

        const avg =
          formatted.length > 0
            ? formatted.reduce((sum, d) => sum + d.total_sales, 0) /
              formatted.length
            : 0;

        setAverageSales(avg);
        setChartData(formatted);
      } catch (err) {
        console.error("โหลดข้อมูล dashboard ล้มเหลว:", err);
        setErrMsg("ไม่สามารถโหลดข้อมูลได้");
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [member_email, token, period]);

  const totalGrowth =
    summary && summary.last_week_sales > 0
      ? ((summary.total_sales - summary.last_week_sales) /
          summary.last_week_sales) *
        100
      : 0;

  const todayGrowth =
    summary && summary.yesterday_sales > 0
      ? ((summary.today_sales - summary.yesterday_sales) /
          summary.yesterday_sales) *
        100
      : 0;

  if (loading) return <p className="loading">กำลังโหลดข้อมูล...</p>;
  if (errMsg)
    return (
      <div className="error-message">
        <p>{errMsg}</p>
      </div>
    );

  return (
    <div className="shop-dashboard">
      <Shopsideber shopName={shop?.shop?.shop_name} />
      <div className="shop-page" style={{ paddingTop: "45px", flexGrow: 1 }}>
        <div className="dashboard-header">
          <h4>รายงานยอดขาย</h4>
        </div>

        {summary ? (
          <>
            <div className="summary-cards">
              <div className="summary-card">
                <h5>ยอดขายรวม</h5>
                <p className="value">฿ {summary.total_sales.toFixed(2)}</p>
                <span
                  className={`growth ${
                    totalGrowth >= 0 ? "positive" : "negative"
                  }`}
                >
                  {totalGrowth >= 0 ? "+" : ""}
                  {totalGrowth.toFixed(2)}%
                </span>
              </div>

              <div className="summary-card">
                <h5>รายได้วันนี้</h5>
                <p className="value">฿ {summary.today_sales.toFixed(2)}</p>
                <span
                  className={`growth ${
                    todayGrowth >= 0 ? "positive" : "negative"
                  }`}
                >
                  {todayGrowth >= 0 ? "+" : ""}
                  {todayGrowth.toFixed(2)}%
                </span>
              </div>

              <div className="summary-card">
                <h5>คำสั่งซื้อ</h5>
                <p className="value">{summary.total_orders}</p>
              </div>

              <div className="summary-card">
                <h5>สินค้ารวม</h5>
                <p className="value">{summary.total_products}</p>
              </div>
            </div>

            <div className="chart-section">
              <div className="chart-header">
                <h5>
                  ยอดขายย้อนหลัง{" "}
                  {period === "7d"
                    ? "7 วัน"
                    : period === "1m"
                    ? "1 เดือน"
                    : period === "6m"
                    ? "6 เดือน"
                    : "1 ปี"}
                </h5>
                <div className="period-selector">
                  {[
                    { id: "7d", label: "7 วัน" },
                    { id: "1m", label: "1 เดือน" },
                    { id: "6m", label: "6 เดือน" },
                    { id: "1y", label: "1 ปี" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setPeriod(opt.id)}
                      className={period === opt.id ? "active" : ""}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart
                    data={chartData}
                    margin={{ top: 30, right: 20, left: 0, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#eaeaea" />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: "#555", fontSize: 12 }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#555", fontSize: 12 }}
                      tickLine={false}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          const value = payload[0].value;
                          return (
                            <div className="chart-tooltip">
                              <p className="label">{label}</p>
                              <p className="value">
                                ยอดขาย: <strong>{value.toFixed(2)} บาท</strong>
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar
                      dataKey="total_sales"
                      fill="#ff4d4f"
                      radius={[4, 4, 0, 0]}
                    />
                    <ReferenceLine
                      y={averageSales}
                      stroke="#2ecc71"
                      strokeDasharray="4 4"
                      label={{
                        value: `Avg ฿${averageSales.toFixed(2)}`,
                        position: "top",
                        fill: "#2ecc71",
                        fontSize: 12,
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="total_sales"
                      stroke="#ff6b81"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p>ยังไม่มีข้อมูลกราฟยอดขาย</p>
              )}
            </div>
          </>
        ) : (
          <p>ยังไม่มีข้อมูลสรุป</p>
        )}
      </div>
    </div>
  );
};

export default ShopDashboard;
