import { GoogleAuth } from "google-auth-library";
import fs from "fs";

async function getAccessToken() {
  try {
    const keyFile = "C:/Users/sanar/Desktop/hint2solve/gemini-key.json"; // <-- adjust if file is elsewhere

    if (!fs.existsSync(keyFile)) {
      console.error("❌ JSON key file not found at:", keyFile);
      return;
    }

    const auth = new GoogleAuth({
      keyFile,
      scopes: ["https://www.googleapis.com/auth/cloud-platform"],
    });

    const client = await auth.getClient();
    const token = await client.getAccessToken();

    console.log("✅ Your Gemini Access Token:");
    console.log(token.token);
  } catch (err) {
    console.error("❌ Error getting access token:", err);
  }
}

getAccessToken();
