const express = require("express");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

const app = express();

/* =========================================
   BASIC SETTINGS
   ========================================= */

app.use(cors());

app.use(express.json());

app.use(express.static("public"));


/* =========================================
   GEMINI
   ========================================= */

if (!process.env.GEMINI_API_KEY) {
    console.error("❌ ไม่พบ GEMINI_API_KEY");
}

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});


/* =========================================
   HOME
   ========================================= */

app.get("/", (req, res) => {

    res.sendFile(
        __dirname + "/public/index.html"
    );

});


/* =========================================
   HEALTH CHECK
   ========================================= */

app.get("/api/health", (req, res) => {

    res.json({
        success: true,
        message: "Blind Assistant Backend is working!"
    });

});


/* =========================================
   CHAT API
   ========================================= */

app.post("/api/chat", async (req, res) => {

    try {

        const { message } = req.body;


        /* ตรวจสอบข้อความ */

        if (!message) {

            return res.status(400).json({

                success: false,

                error:
                    "กรุณาส่ง message มาด้วย"

            });

        }


        console.log(
            "📩 User:",
            message
        );


        /* =====================================
           ส่งคำถามไป Gemini
           ===================================== */

        const response =
            await ai.models.generateContent({

                model:
                    "gemini-3.6-flash",

                contents: `
คุณคือ Blind Assistant
ผู้ช่วยสำหรับผู้พิการทางสายตา

หน้าที่ของคุณคือ:
- ตอบคำถามด้วยภาษาที่เข้าใจง่าย
- ตอบสั้น กระชับ และชัดเจน
- หากผู้ใช้ถามเกี่ยวกับสิ่งของหรือสภาพแวดล้อม
  ให้บอกข้อมูลที่เป็นประโยชน์และปลอดภัย
- หากเป็นสถานการณ์ที่อาจเป็นอันตราย
  ให้เตือนผู้ใช้ก่อน
- ใช้ภาษาไทยเป็นหลัก

คำถามของผู้ใช้:
${message}
`

            });


        /* =====================================
           ดึงคำตอบ
           ===================================== */

        const answer =
            response.text;


        console.log(
            "🤖 Gemini:",
            answer
        );


        /* =====================================
           ส่งคำตอบกลับเว็บ
           ===================================== */

        res.json({

            success: true,

            answer: answer

        });


    } catch (error) {

        console.error(
            "❌ Gemini Error:",
            error
        );


        res.status(500).json({

            success: false,

            error:
                "เกิดข้อผิดพลาดในการเรียก Gemini"

        });

    }

});


/* =========================================
   404
   ========================================= */

app.use((req, res) => {

    res.status(404).json({

        success: false,

        error:
            "ไม่พบ API หรือหน้าที่ร้องขอ"

    });

});


/* =========================================
   START SERVER
   ========================================= */

const PORT =
    process.env.PORT || 3000;


app.listen(
    PORT,
    "0.0.0.0",
    () => {

        console.log(
            `🚀 Blind Assistant Backend running on port ${PORT}`
        );

        console.log(
            `🌐 Local: http://localhost:${PORT}`
        );

    }
);