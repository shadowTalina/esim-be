const admin = require('firebase-admin');
const path = require('path');

// Initialize Firebase Admin SDK
let firebaseApp;

try {
  // Check if Firebase is already initialized
  if (!admin.apps.length) {
    const serviceAccountPath = path.join(__dirname, '..', 'asfor-dfa6a-firebase-adminsdk-fbsvc-f5d549682c.json');
    
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert(serviceAccountPath),
    });
    
    console.log('Firebase Admin SDK initialized successfully');
  } else {
    firebaseApp = admin.app();
    console.log('Firebase Admin SDK already initialized');
  }
} catch (error) {
  console.error('Error initializing Firebase Admin SDK:', error);
  firebaseApp = null;
}

/**
 * Send push notification to a specific user
 * @param {string} fcmToken - User's FCM token
 * @param {string} title - Notification title
 * @param {string} body - Notification body
 * @param {Object} data - Additional data to send with notification
 * @returns {Promise<Object>} - Result of the notification send operation
 */
const sendNotification = async (fcmToken, title, body, data = {}) => {
  try {
    if (!firebaseApp) {
      throw new Error('Firebase Admin SDK not initialized');
    }

    if (!fcmToken) {
      throw new Error('FCM token is required');
    }

    const message = {
      token: fcmToken,
      notification: {
        title: title,
        body: body,
      },
      data: data,
      android: {
        priority: "high",
        notification: {
          channel_id: "high_importance_channel",
        },
      },
    };

    console.log('Sending notification:', message);

    const response = await admin.messaging().send(message);
    
    console.log('Notification sent successfully:', response);
    
    return {
      success: true,
      messageId: response,
      message: 'Notification sent successfully'
    };
  } catch (error) {
    console.error('Error sending notification:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Send notification to multiple users
 * @param {Array<string>} fcmTokens - Array of FCM tokens
 * @param {string} title - Notification title
 * @param {string} body - Notification body
 * @param {Object} data - Additional data to send with notification
 * @returns {Promise<Object>} - Result of the notification send operation
 */
const sendNotificationToMultiple = async (fcmTokens, title, body, data = {}) => {
  try {
    if (!firebaseApp) {
      throw new Error('Firebase Admin SDK not initialized');
    }

    if (!fcmTokens || fcmTokens.length === 0) {
      throw new Error('FCM tokens are required');
    }

    const message = {
      notification: {
        title: title,
        body: body,
      },
      data: data,
      android: {
        priority: "high",
        notification: {
          channel_id: "high_importance_channel",
        },
      },
      tokens: fcmTokens,
    };

    console.log('Sending notification to multiple users:', fcmTokens.length);

    const response = await admin.messaging().sendMulticast(message);
    
    console.log('Multicast notification sent successfully:', response);
    
    return {
      success: true,
      successCount: response.successCount,
      failureCount: response.failureCount,
      responses: response.responses
    };
  } catch (error) {
    console.error('Error sending multicast notification:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = {
  sendNotification,
  sendNotificationToMultiple,
  firebaseApp
};
