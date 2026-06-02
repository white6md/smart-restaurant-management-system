import dotenv from "dotenv";

dotenv.config();

const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";
const clientUrls = (process.env.CLIENT_URLS || clientUrl)
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean);

export const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGO_URI || "mongodb://localhost:27017/smartbite",
  jwtSecret: process.env.JWT_SECRET || "dev-smartbite-secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientUrl,
  clientUrls,
  uploadProvider: process.env.UPLOAD_PROVIDER || "local",
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET
  }
};
