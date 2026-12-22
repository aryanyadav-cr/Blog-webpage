const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/User");
const { sendWelcomeEmail } = require("../utils/mailer");

const clientID = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const backendUrl = (process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`).replace(/\/$/, "");
const callbackURL = process.env.GOOGLE_CALLBACK_URL || `${backendUrl}/auth/google/callback`;

if (clientID && clientSecret) {
  passport.use(
    new GoogleStrategy(
      {
        clientID,
        clientSecret,
        callbackURL,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value?.trim().toLowerCase();
          const photo = profile.photos?.[0]?.value || "";
          const displayName = (profile.displayName || "").trim();

          let user = await User.findOne({ googleId: profile.id });

          if (!user) {
            if (!email) {
              return done(new Error("Google account did not provide an email address."));
            }

            user = await User.findOne({ email });

            if (user) {
              user.googleId = profile.id;
              if (!user.avatar && photo) {
                user.avatar = photo;
              }
              await user.save();
            } else {
              user = await User.create({
                googleId: profile.id,
                fullname: displayName || email.split("@")[0],
                email,
                avatar: photo,
              });
              sendWelcomeEmail({ to: user.email, fullname: user.fullname }).catch((err) =>
                console.warn("Welcome email failed:", err.message)
              );
            }
          }

          return done(null, user);
        } catch (err) {
          return done(err);
        }
      }
    )
  );
} else {
  console.warn("Google OAuth disabled: GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is missing.");
}

module.exports = passport;
