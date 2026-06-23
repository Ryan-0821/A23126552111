import axios from 'axios';

const AUTH_CREDENTIALS = {
  email: 'pulanisteveryan.23.csm@anits.edu.in',
  name: 'steve ryan',
  rollNo: 'a23126552111',
  accessCode: 'MTqxar',
  clientID: 'c3ff77dd-e731-4e49-b514-4fe1a61a3fcb',
  clientSecret: 'rfvTAVTmSaNmcXyQ',
};

const AUTH_URL = '/evaluation-service/auth';

let currentToken = '';
let tokenExpiry = 0;

export async function getAuthToken() {
  const now = Math.floor(Date.now() / 1000);

  if (!currentToken || now >= tokenExpiry - 60) {
    await refreshToken();
  }

  return currentToken;
}

async function refreshToken() {
  try {
    const response = await axios.post(AUTH_URL, AUTH_CREDENTIALS);
    currentToken = response.data.access_token;
    tokenExpiry = response.data.expires_in;
  } catch (error) {
    // Keep using existing token if refresh fails
  }
}

export function setAuthToken(token, expiresIn) {
  currentToken = token;
  if (expiresIn) tokenExpiry = expiresIn;
}
