import ContactMessage from '../models/ContactMessage.js';
import Profile from '../models/Profile.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { sendContactNotification } from '../services/emailService.js';

export const submitContactMessage = asyncHandler(async (req, res) => {
  // Honeypot check: bots often fill hidden `website` field
  if (req.body.website) {
    return res.status(200).json({
      success: true,
      message: 'Message received. Thank you for reaching out!',
    });
  }

  const { name, email, subject, message } = req.body;
  const ipAddress = req.ip || req.headers['x-forwarded-for'] || '';

  const profile = await Profile.findOne({ singletonKey: 'primary' }).select('email').lean();
  const emailNotified = await sendContactNotification({
    name,
    email,
    subject,
    message,
    recipientEmail: profile?.email,
  });

  const saved = await ContactMessage.create({
    name,
    email,
    subject,
    message,
    ipAddress: typeof ipAddress === 'string' ? ipAddress : '',
    emailNotified,
  });

  res.status(201).json({
    success: true,
    message: 'Your message has been sent successfully!',
    data: { id: saved._id },
  });
});

export const getMessagesAdmin = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { subject: regex }, { message: regex }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [messages, total, unreadCount] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    ContactMessage.countDocuments(filter),
    ContactMessage.countDocuments({ status: 'unread' }),
  ]);

  res.json({
    success: true,
    data: messages,
    unreadCount,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const updateMessageStatus = asyncHandler(async (req, res) => {
  const updated = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );

  if (!updated) {
    throw new ApiError(404, 'Message not found');
  }

  res.json({
    success: true,
    message: `Message marked as ${req.body.status}`,
    data: updated,
  });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const deleted = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Message not found');
  }
  res.json({ success: true, message: 'Message deleted successfully' });
});
