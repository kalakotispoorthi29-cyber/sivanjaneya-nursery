import { dbService } from './db';
import { isFirebaseInitialized } from './firebase';

const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || '';
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '';
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '';

const logEmailToDB = async (type, toEmail, toName, subject, bodyParams) => {
  const emailLog = {
    type,
    toEmail,
    toName,
    subject,
    params: bodyParams,
    timestamp: new Date().toISOString(),
    status: (EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY) ? 'Sent' : 'Simulated (Sandbox)'
  };

  try {
    await dbService.addNotification({
      title: `Email: ${subject}`,
      message: `Email notification (${type}) queued for ${toName} (${toEmail}).`,
      type: 'email_log',
      read: false,
      createdAt: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    });
    console.log(`%c[Email Service: ${type}]`, 'color: #10b981; font-weight: bold;', {
      to: `${toName} <${toEmail}>`,
      subject,
      params: bodyParams,
      status: emailLog.status
    });
  } catch (err) {
    console.error("Failed to log email trigger:", err);
  }
};

const sendEmailJS = async (serviceId, templateId, publicKey, templateParams) => {
  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: templateParams
      })
    });
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`EmailJS sending failed: ${response.status} - ${errText}`);
    }
    return true;
  } catch (err) {
    console.error("EmailJS network error:", err);
    return false;
  }
};

export const emailService = {
  // 1. Welcome Registration Email
  async sendWelcomeEmail(toEmail, toName) {
    const subject = `Welcome to Sivanjaneya Club, ${toName}! 🌿`;
    const params = {
      subject,
      to_name: toName,
      to_email: toEmail,
      message_body: `Thank you for registering at Sivanjaneya Nursery. Your premium digital gardening dashboard is now active. Explore our exclusive catalog, track plant health using AI diagnostics, and save your favorites today!`
    };

    await logEmailToDB('welcome_registration', toEmail, toName, subject, params);

    if (EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY) {
      await sendEmailJS(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, params);
    }
  },

  // 2. Inquiry / Order Confirmation Email
  async sendInquiryConfirmationEmail(toEmail, toName, orderId, totalAmount, itemsList = []) {
    const subject = `Inquiry Confirmed - Reference #${orderId} 📦`;
    const itemsText = itemsList.map(item => `${item.name} (x${item.quantity}) - ₹${item.price}`).join(', ');
    const params = {
      subject,
      to_name: toName,
      to_email: toEmail,
      message_body: `We have received your WhatsApp inquiry reference #${orderId} for a total value of ₹${totalAmount}.\n\nItems selected: ${itemsText}.\n\nOur nursery managers will confirm availability and coordinate dispatch details shortly via WhatsApp.`
    };

    await logEmailToDB('inquiry_confirmation', toEmail, toName, subject, params);

    if (EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY) {
      await sendEmailJS(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, params);
    }
  },

  // 3. New Plant Collection Email
  async sendNewCollectionEmail(toEmail, toName, plantName, description, price) {
    const subject = `New botanical arrival: ${plantName}! 🌱`;
    const params = {
      subject,
      to_name: toName,
      to_email: toEmail,
      message_body: `A new plant species has been added to our catalog: ${plantName} available for ₹${price}.\n\nDescription: ${description}.\n\nCheck out the details and add it to your garden collection today!`
    };

    await logEmailToDB('new_plant_collection', toEmail, toName, subject, params);

    if (EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY) {
      await sendEmailJS(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, params);
    }
  },



  // 6. Newsletter Subscription Email
  async sendNewsletterSubscriptionEmail(toEmail) {
    const subject = `Subscribed to Sivanjaneya Nursery Newsletters 📧`;
    const params = {
      subject,
      to_name: 'Subscriber',
      to_email: toEmail,
      message_body: `Thank you for subscribing to our newsletter! You will now receive monthly care reminders, catalog additions, and seasonal discounts directly in your inbox.`
    };

    await logEmailToDB('newsletter_updates', toEmail, 'Subscriber', subject, params);

    if (EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY) {
      await sendEmailJS(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, params);
    }
  }
};
