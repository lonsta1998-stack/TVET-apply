// ============================================================
// FIREBASE CONFIG — REPLACE WITH YOUR OWN PROJECT'S VALUES
// ============================================================
// 1. Go to console.firebase.google.com → create a project
// 2. Project settings → General → "Your apps" → Web app (</>) → register
// 3. Copy the firebaseConfig object it gives you and paste below
// 4. Enable Authentication → Sign-in method → Email/Password AND Phone
// 5. Enable Firestore Database (start in production mode)
// 6. Deploy firestore.rules (see that file) via Firebase Console →
//    Firestore → Rules tab → paste contents → Publish
// ============================================================

const firebaseConfig = {
  apiKey: "AIzaSyCTVx__vsMGy02oDsyWIb2fRMKNaYdfS3s",
  authDomain: "tvet-apply.firebaseapp.com",
  projectId: "tvet-apply",
  storageBucket: "tvet-apply.firebasestorage.app",
  messagingSenderId: "882881161838",
  appId: "1:882881161838:web:e4186fcddd1ddb982f547f"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
