import React, { useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const ShopPage = () => {
  const navigate = useNavigate();
  const member_email = localStorage.getItem("member_email");
  const token = localStorage.getItem("token");

  useEffect(() => {
    const checkShopStatus = async () => {
      try {
        const res = await axios.get(
          "http://localhost/worky/public/api/member/my-shop",
          {
            params: { member_email },
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );

        const shopName =
          res?.data?.data?.shop?.shop_name ??
          res?.data?.shop?.shop_name ??
          res?.data?.shop_name ??
          null;

        if (shopName) {
          navigate("/shop/dashboard");
        } else {
          navigate("/shop/intro");
        }
      } catch (error) {
        console.error("เกิดข้อผิดพลาด:", error);
        navigate("/shop/intro");
      }
    };

    checkShopStatus();
  }, [member_email, token, navigate]);

  return <p>กำลังโหลดข้อมูลร้านค้า...</p>;
};

export default ShopPage;
