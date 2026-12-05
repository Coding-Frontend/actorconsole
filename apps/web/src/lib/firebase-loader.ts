/**
 * Lazy entry point to the Firebase client (which includes firebase/auth). Code
 * that runs on every page imports this instead of "@/lib/firebase" so Firebase
 * is downloaded only when it is actually used.
 */
export const loadFirebase = () => import("@/lib/firebase");
