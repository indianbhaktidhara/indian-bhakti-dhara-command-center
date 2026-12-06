import { initializeApp, applicationDefault, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

const app = getApps()[0] || initializeApp({
  credential: applicationDefault(),
  ...(process.env.FIREBASE_PROJECT_ID ? { projectId: process.env.FIREBASE_PROJECT_ID } : {})
});
export const adminAuth = getAuth(app);
export const firestore = getFirestore(app);
export { FieldValue };
