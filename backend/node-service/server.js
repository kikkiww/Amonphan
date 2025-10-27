// const express = require("express");
// const cors = require("cors");
// const generatePayload = require("promptpay-qr");
// const qrcode = require("qrcode");

// const app = express();
// app.use(cors());
// app.use(express.json());

// // API สร้าง QR พร้อมเพย์
// app.post("/generate-qr", async (req, res) => {
//   try {
//     const { mobile, amount } = req.body;
//     const payload = generatePayload(mobile, { amount });
//     const qrImage = await qrcode.toDataURL(payload);

//     res.json({ payload, qr_image: qrImage });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// app.listen(4000, () =>
//   console.log("QR Service running on http://localhost:4000")
// );
const express = require("express");
const cors = require("cors");
const generatePayload = require("promptpay-qr");
const qrcode = require("qrcode");

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.post("/generate-qr", async (req, res) => {
  try {
    const { mobile, amount } = req.body;
    if (!mobile || !amount)
      return res.status(400).json({ error: "Missing mobile or amount" });

    const numericAmount = Number(amount);
    if (isNaN(numericAmount)) {
      return res.status(400).json({ error: "Invalid amount" });
    }

    const payload = generatePayload(mobile, { amount: numericAmount });
    const qrImage = await qrcode.toDataURL(payload);

    res.json({ payload, qr_image: qrImage });
  } catch (err) {
    console.error("QR Generation Error:", err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(4000, () =>
  console.log(" QR Service running on http://localhost:4000")
);
