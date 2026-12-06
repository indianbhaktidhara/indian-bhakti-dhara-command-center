import { firestore, FieldValue } from "./firebaseAdmin.js";
export async function recordQuota(uid: string, units: number) {
  const day = new Date().toISOString().slice(0, 10);
  const ref = firestore.doc(`users/${uid}/quota/${day}`);
  await ref.set({ day, estimatedUnits: FieldValue.increment(units), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  const snap = await ref.get();
  return { used: Number(snap.data()?.estimatedUnits || 0), limit: 10000, label: "Estimated API quota usage" };
}
