import { ContactMessage } from '../models/ContactMessage.js';
import { asyncHandler, sendSuccess } from '../utils/apiHelpers.js';

export const submitContactMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;

  const record = await ContactMessage.create({
    name,
    email: email.toLowerCase(),
    subject,
    message,
    status: 'new',
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Thank you for contacting AutoVerse. Your message has been received.',
    data: {
      contact: {
        id: record._id,
        subject: record.subject,
        createdAt: record.createdAt,
      },
    },
  });
});
