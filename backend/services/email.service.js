/**
 * Email Service
 * Handles SMTP/email operations for verification, alerts, and applications.
 */
class EmailService {
  /**
   * Send transactional email to target recipient
   * @param {string} to
   * @param {string} subject
   * @param {string} htmlBody
   * @returns {boolean} Delivery status
   */
  async sendEmail(to, subject, htmlBody) {
    // Service stub
    return true;
  }
}

module.exports = new EmailService();
