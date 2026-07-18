export const emailTemplates = {
  sendOtp: (name: string, otp: string) => `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
        .container { background: #f9fafb; border-radius: 8px; padding: 24px; }
        .otp { background: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #111827; margin: 20px 0; }
        .footer { color: #6b7280; font-size: 14px; margin-top: 24px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Verify Your Email</h1>
        <p>Hi ${name},</p>
        <p>Use this 6-digit code to verify your email address:</p>
        <div class="otp">${otp}</div>
        <p>This code expires in 15 minutes.</p>
        <div class="footer">
            <p>If you didn't request this, you can ignore this email.</p>
        </div>
    </div>
</body>
</html>`,

  accountCreated: (name: string) => `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
        .container { background: #f9fafb; border-radius: 8px; padding: 24px; }
        .footer { color: #6b7280; font-size: 14px; margin-top: 24px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Welcome to Kruviq!</h1>
        <p>Hi ${name},</p>
        <p>Your account has been created successfully. Welcome aboard!</p>
        <div class="footer">
            <p>Best regards,</p>
            <p>The Kruviq Team</p>
        </div>
    </div>
</body>
</html>`,

  storeCreated: (name: string, storeName: string) => `
<!DOCTYPE html>
<head>
    <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
        .container { background: #f9fafb; border-radius: 8px; padding: 24px; }
        .footer { color: #6b7280; font-size: 14px; margin-top: 24px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Your Store Has Been Created!</h1>
        <p>Hi ${name},</p>
        <p>Great news! Your store <strong>${storeName}</strong> has been created successfully!</p>
        <div class="footer">
            <p>Best regards,</p>
            <p>The Kruviq Team</p>
        </div>
    </div>
</body>
</html>`,

  loginNotification: (name: string, loginTime: string) => `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
        .container { background: #f9fafb; border-radius: 8px; padding: 24px; }
        .alert { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px; border-radius: 0 8px 8px 0; margin: 16px 0; }
        .footer { color: #6b7280; font-size: 14px; margin-top: 24px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>New Login to Your Account</h1>
        <p>Hi ${name},</p>
        <div class="alert">We noticed a new login to your Kruviq account at ${loginTime}.</div>
        <p>If this was you, you can ignore this email. If you didn't make this login, please change your password immediately.</p>
        <div class="footer">
            <p>Best regards,</p>
            <p>The Kruviq Team</p>
        </div>
    </div>
</body>
</html>`,

  orderConfirmation: (name: string, orderId: string, total: number, items: Array<{ name: string; quantity: number; unitPrice: number }>) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
    .container { background: #f9fafb; border-radius: 8px; padding: 24px; }
    .order-details { background: white; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin: 16px 0; }
    .order-item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
    .order-item:last-child { border-bottom: none; }
    .total-row { display: flex; justify-content: space-between; padding: 12px 0; font-weight: bold; font-size: 1.1em; }
    .footer { color: #6b7280; font-size: 14px; margin-top: 24px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>Order Confirmation</h1>
    <p>Hi ${name},</p>
    <p>Thank you for your order! We've received it and will process it shortly.</p>
    <div class="order-details">
      <p><strong>Order ID:</strong> ${orderId}</p>
      <h3 style="margin-top: 16px; margin-bottom: 8px;">Order Items</h3>
      ${items.map(item => `
        <div class="order-item">
          <span>${item.name} x ${item.quantity}</span>
          <span>$${(item.unitPrice * item.quantity).toFixed(2)}</span>
        </div>
      `).join('')}
      <div class="total-row">
        <span>Total</span>
        <span>$${total.toFixed(2)}</span>
      </div>
    </div>
    <p>We'll be in touch soon with updates about your order.</p>
    <div class="footer">
      <p>Best regards,</p>
      <p>The Kruviq Team</p>
    </div>
  </div>
</body>
</html>`,

  newOrderNotification: (ownerName: string, storeName: string, orderId: string, customerName: string, customerEmail: string, total: number, items: Array<{ name: string; quantity: number; unitPrice: number }>) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
    .container { background: #f9fafb; border-radius: 8px; padding: 24px; }
    .order-details { background: white; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin: 16px 0; }
    .order-item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
    .order-item:last-child { border-bottom: none; }
    .total-row { display: flex; justify-content: space-between; padding: 12px 0; font-weight: bold; font-size: 1.1em; }
    .footer { color: #6b7280; font-size: 14px; margin-top: 24px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>New Order Received!</h1>
    <p>Hi ${ownerName},</p>
    <p>You've received a new order at <strong>${storeName}</strong>!</p>
    <div class="order-details">
      <p><strong>Order ID:</strong> ${orderId}</p>
      <p><strong>Customer:</strong> ${customerName} (${customerEmail})</p>
      <h3 style="margin-top: 16px; margin-bottom: 8px;">Order Items</h3>
      ${items.map(item => `
        <div class="order-item">
          <span>${item.name} x ${item.quantity}</span>
          <span>$${(item.unitPrice * item.quantity).toFixed(2)}</span>
        </div>
      `).join('')}
      <div class="total-row">
        <span>Total</span>
        <span>$${total.toFixed(2)}</span>
      </div>
    </div>
    <p>Log in to your Kruviq dashboard to view and process this order.</p>
    <div class="footer">
      <p>Best regards,</p>
      <p>The Kruviq Team</p>
    </div>
  </div>
</body>
</html>`,
};
