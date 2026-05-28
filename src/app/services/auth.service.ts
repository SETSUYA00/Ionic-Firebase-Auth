import { Injectable } from '@angular/core';
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signInWithCredential,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { Capacitor } from '@capacitor/core';

const auth = getAuth();

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  
  async register(email: string, password: string) {
    return createUserWithEmailAndPassword(auth, email, password);
  }

  async login(email: string, password: string) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  async googleSignIn() {
    // Check if running on native mobile (Android/iOS)
    if (Capacitor.isNativePlatform()) {
      // Use native Capacitor Firebase Auth
      const result = await FirebaseAuthentication.signInWithGoogle();
      
      // CRITICAL FIX: Sign in to Firebase JS SDK with the native credential
      // This makes auth.currentUser work properly
      if (result.credential?.idToken) {
        const credential = GoogleAuthProvider.credential(
          result.credential.idToken,
          result.credential.accessToken || undefined
        );
        await signInWithCredential(auth, credential);
      }
      
      return result;
    } else {
      // Use web Firebase Auth (for browser/PWA)
      const provider = new GoogleAuthProvider();
      return signInWithPopup(auth, provider);
    }
  }

  async logout() {
    if (Capacitor.isNativePlatform()) {
      await FirebaseAuthentication.signOut();
    }
    return signOut(auth);
  }

  getUser(): User | null {
    return auth.currentUser;
  }

  onAuthStateChanged(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
  }
}