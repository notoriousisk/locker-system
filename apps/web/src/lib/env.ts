function requireEnv(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

const firebaseApiKey = requireEnv(
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  "NEXT_PUBLIC_FIREBASE_API_KEY"
);

const firebaseAuthDomain = requireEnv(
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN"
);

const firebaseProjectId = requireEnv(
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID"
);

const firebaseStorageBucket = requireEnv(
  process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET"
);

const firebaseMessagingSenderId = requireEnv(
  process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID"
);

const firebaseAppId = requireEnv(
  process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  "NEXT_PUBLIC_FIREBASE_APP_ID"
);

export const publicEnv = {
  firebaseApiKey,
  firebaseAuthDomain,
  firebaseProjectId,
  firebaseStorageBucket,
  firebaseMessagingSenderId,
  firebaseAppId,
  firebaseMeasurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || undefined
} as const;
