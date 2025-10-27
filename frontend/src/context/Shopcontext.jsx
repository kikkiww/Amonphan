import { createContext, useContext, useState } from "react";

const ShopContext = createContext();

export const ShopProvider = ({ children }) => {
  const [shopData, setShopData] = useState({
    shop_name: "",
    payment_type: "",
    bank_name: "",
    account_number: "",
    account_name: "",
    promptpay_number: "",
    member_email: "",
  });

  const updateShopData = (updates) => {
    setShopData((prev) => ({ ...prev, ...updates }));
  };

  return (
    <ShopContext.Provider value={{ shopData, updateShopData }}>
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => useContext(ShopContext);
