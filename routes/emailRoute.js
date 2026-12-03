const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');

const sendEmail = require('../services/email');


// SEND EMAIL
router.post('/send-email', async (req, res) => {
    const { customerName, company, email, phoneNumber, enquieryNature, message } = req.body;

    try {
        const emailResponse = await sendEmail(customerName, company, email, phoneNumber, enquieryNature, message);

        if (emailResponse) {
            return res.json({ success: true, message: "Your Message Has Been Received!" });
        } else {
            return res.status(500).json({ message: "Failed to send email. Please try again later." });
        }

    } catch (error) {
        console.error("Email Route Error:", error);
        return res.status(500).json({ message: error.message || "Internal Server Error" });
    }
});

module.exports = router;