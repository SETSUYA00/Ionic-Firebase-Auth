import { Injectable } from '@angular/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';

@Injectable({
  providedIn: 'root'
})
export class NativeAuthService {

  async googleSignIn() {
    try {
      const result = await FirebaseAuthentication.signInWithGoogle();
      return result.user;
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      throw error;
    }
  }

  async logout() {
    await FirebaseAuthentication.signOut();
  }

  async getCurrentUser() {
    const result = await FirebaseAuthentication.getCurrentUser();
    return result.user;
  }

  async isAuthenticated() {
    const user = await this.getCurrentUser();
    return user !== null;
  }
}