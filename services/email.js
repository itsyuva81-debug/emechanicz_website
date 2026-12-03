const { Resend } = require('resend');
require('dotenv').config();

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendEmail(customerName, company, email, phoneNumber, enquieryNature, message) {
    try {
        await resend.emails.send({
            from: 'website@emechanicz.com',
            to: 'sales@emechanicz.com',
            cc: 'service@emechanicz.com',
            subject: `Enquiry for ${enquieryNature}.`,
            html: `<br>Customer Name : ${customerName}<br>Company : ${company}<br>Email : ${email}<br>Phone Number : ${phoneNumber}<br>Message: \n${message}`
        });
        return true;
    } catch (error) {
        console.error('Error while sending email : ', error);
        return false;
    }
}

module.exports = sendEmail;