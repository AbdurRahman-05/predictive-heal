require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// 🔧 TWILIO CONFIGURATION — loaded from .env
// ============================================
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN  = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_PHONE_FROM  = process.env.TWILIO_PHONE_FROM;
const RECIPIENT_PHONE    = process.env.RECIPIENT_PHONE;
// ============================================

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// ─── SMS Alert Endpoint ──────────────────────
app.post('/send-alert', async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ success: false, error: 'Message is required' });
    }

    // Don't attempt if credentials aren't set
    if (!TWILIO_ACCOUNT_SID) {
        console.log('⚠️  Twilio credentials not configured. SMS not sent.');
        console.log('📩 Alert message:', message);
        return res.json({
            success: false,
            error: 'Twilio credentials not configured. Update server.js with your credentials.'
        });
    }

    try {
        // Lazy-load Twilio only when credentials are configured
        const twilio = require('twilio');
        const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);

        const sms = await client.messages.create({
            body: message,
            from: TWILIO_PHONE_FROM,
            to: RECIPIENT_PHONE
        });

        console.log(`✅ SMS sent! SID: ${sms.sid}`);
        res.json({ success: true, sid: sms.sid });

    } catch (err) {
        console.error('❌ Twilio Error:', err.message);
        res.status(500).json({ success: false, error: err.message });
    }
});

// ─── Start Server ────────────────────────────
app.listen(PORT, () => {
    console.log(`\n🏥 ICU Patient Monitor Server`);
    console.log(`   Running at: http://localhost:${PORT}`);
    console.log(`   Open this URL in your browser\n`);

    if (!TWILIO_ACCOUNT_SID) {
        console.log(`⚠️  WARNING: Twilio credentials are not configured!`);
        console.log(`   Edit server.js and fill in your Twilio details.\n`);
    }
});
