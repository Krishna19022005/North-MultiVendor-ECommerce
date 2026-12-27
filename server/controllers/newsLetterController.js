
const NewsletterSubscriber = require("../models/NewsletterSubscriber");

// POST /api/newsletter/subscribe
const subscribeToNewsletter = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email address is required",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    const existingSubscriber = await NewsletterSubscriber.findOne({
      email,
    });

    if (existingSubscriber) {
      if (existingSubscriber.isSubscribed) {
        return res.status(200).json({
          success: true,
          alreadySubscribed: true,
          message: "You are already subscribed to our newsletter.",
        });
      }

      existingSubscriber.isSubscribed = true;
      existingSubscriber.subscribedAt = new Date();
      existingSubscriber.unsubscribedAt = null;

      await existingSubscriber.save();

      return res.status(200).json({
        success: true,
        message: "You have successfully subscribed again!",
      });
    }

    await NewsletterSubscriber.create({
      email,
      isSubscribed: true,
    });

    return res.status(201).json({
      success: true,
      message: "Thank you for subscribing to our newsletter!",
    });
  } catch (error) {
    // Handles simultaneous duplicate subscription requests.
    if (error.code === 11000) {
      return res.status(200).json({
        success: true,
        alreadySubscribed: true,
        message: "You are already subscribed to our newsletter.",
      });
    }

    console.error("Newsletter subscription error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to subscribe. Please try again later.",
    });
  }
};

module.exports = {
  subscribeToNewsletter,
};
