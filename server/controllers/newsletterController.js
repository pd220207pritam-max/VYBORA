import Newsletter from '../models/Newsletter.js';

export const subscribe = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !/^\S+@\S+\.\S+$/.test(String(email).trim())) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    const normalized = String(email).trim().toLowerCase();
    const existing = await Newsletter.findOne({ email: normalized });
    if (existing) {
      return res.status(200).json({ message: 'You are already subscribed to VYBORA edits.' });
    }

    await Newsletter.create({ email: normalized });
    res.status(201).json({ message: 'Welcome to VYBORA. Check your inbox for 10% off your first order.' });
  } catch (err) {
    next(err);
  }
};
