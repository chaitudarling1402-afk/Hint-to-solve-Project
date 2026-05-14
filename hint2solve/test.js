import fetch from 'node-fetch';
import { JWT } from 'google-auth-library';

const KEY_FILE = './gemini-key.json';
const SCOPES = ['https://www.googleapis.com/auth/generative-language'];

async function testGemini() {
  try {
    const client = new JWT({
      keyFile: KEY_FILE,
      scopes: SCOPES,
    });

    const tokenResponse = await client.getAccessToken();
    const accessToken = tokenResponse.token;

    if (!accessToken) throw new Error('Unable to get access token');

    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: 'Hello, test JSON output.'
                }
              ]
            }
          ]
        }),
      }
    );

    const data = await response.json();
    console.log('✅ Gemini response:', data);
  } catch (err) {
    console.error('❌ Error calling Gemini API:', err);
  }
}

testGemini();
