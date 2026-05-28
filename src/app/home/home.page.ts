import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { LoadingController, ToastController, AlertController, Platform } from '@ionic/angular';
import { getAuth, onAuthStateChanged } from 'firebase/auth';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false
})
export class HomePage implements OnInit {
  user: any = null;
  userInitials: string = '';
  displayName: string = '';
  displayEmail: string = '';
  provider: string = '';
  photoURL: string = '';
  isLoading: boolean = true;

  constructor(
    private authService: AuthService,
    private router: Router,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController,
    private platform: Platform
  ) {}

  ngOnInit() {
    this.loadUser();
    
    // Also listen to Firebase auth state directly as backup
    const auth = getAuth();
    onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        console.log('Firebase auth state user:', firebaseUser);
        this.processUserData(firebaseUser);
      }
    });
  }

  // CRITICAL: Reload user data every time page becomes active
  ionViewWillEnter() {
    console.log('Home page entering view');
    this.isLoading = true;
    this.loadUser();
    
    // Small delay for mobile to ensure auth state is ready
    setTimeout(() => {
      const auth = getAuth();
      const currentUser = auth.currentUser;
      if (currentUser) {
        console.log('Delayed auth check found user:', currentUser.email);
        this.processUserData(currentUser);
      }
      this.isLoading = false;
    }, this.platform.is('hybrid') ? 800 : 100);
  }

  loadUser() {
    try {
      // Try multiple ways to get the user
      let userData = this.authService.getUser();
      
      // If authService returns null/undefined, try Firebase directly
      if (!userData) {
        const auth = getAuth();
        userData = auth.currentUser;
        console.log('Fallback to Firebase currentUser:', userData?.email);
      }
      
      this.user = userData;
      this.processUserData(userData);
    } catch (error) {
      console.error('Error loading user:', error);
      this.isLoading = false;
    }
  }

  processUserData(user: any) {
    if (!user) {
      console.log('No user data to process');
      this.userInitials = '';
      this.displayName = 'Guest';
      this.displayEmail = 'Not signed in';
      this.provider = '';
      this.photoURL = '';
      this.isLoading = false;
      return;
    }

    console.log('Processing user data:', user);

    // Handle nested structures from different auth methods
    const rawUser = user.user || user; // Unwrap if nested

    // EMAIL - Check every possible location
    this.displayEmail = 
      rawUser.email || 
      rawUser.providerData?.[0]?.email || 
      user.email || 
      user.providerData?.[0]?.email || 
      'No email available';

    // DISPLAY NAME
    this.displayName = 
      rawUser.displayName || 
      rawUser.providerData?.[0]?.displayName || 
      user.displayName || 
      user.providerData?.[0]?.displayName || 
      this.displayEmail.split('@')[0] || 
      'User';

    // PHOTO URL
    this.photoURL = 
      rawUser.photoURL || 
      rawUser.providerData?.[0]?.photoURL || 
      user.photoURL || 
      user.providerData?.[0]?.photoURL || 
      '';

    // PROVIDER
    const providerId = 
      rawUser.providerData?.[0]?.providerId || 
      user.providerData?.[0]?.providerId || 
      rawUser.providerId || 
      'password';
    
    this.provider = providerId;

    // UID (for user object reference)
    if (!this.user?.uid && rawUser.uid) {
      this.user = { ...this.user, uid: rawUser.uid };
    }

    // METADATA
    if (rawUser.metadata && !this.user?.metadata) {
      this.user = { ...this.user, metadata: rawUser.metadata };
    }

    // GENERATE INITIALS
    if (this.displayName && this.displayName !== 'User' && this.displayName !== 'Guest') {
      this.userInitials = this.displayName
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    } else {
      this.userInitials = this.displayEmail[0]?.toUpperCase() || 'U';
    }

    this.isLoading = false;
    console.log('Processed displayName:', this.displayName);
    console.log('Processed email:', this.displayEmail);
    console.log('Processed photoURL:', this.photoURL);
  }

  getProviderIcon(): string {
    if (this.provider.includes('google')) return 'logo-google';
    return 'mail-outline';
  }

  getProviderLabel(): string {
    if (this.provider.includes('google')) return 'Google';
    return 'Email';
  }

  getProviderColor(): string {
    if (this.provider.includes('google')) return 'danger';
    return 'primary';
  }

  async logout() {
    const alert = await this.alertCtrl.create({
      header: 'Sign out',
      message: 'Are you sure you want to sign out?',
      cssClass: 'github-alert',
      buttons: [
        { 
          text: 'Cancel', 
          role: 'cancel',
          cssClass: 'alert-cancel-btn'
        },
        {
          text: 'Sign out',
          cssClass: 'alert-confirm-btn',
          handler: async () => {
            const loading = await this.loadingCtrl.create({
              message: 'Signing out...',
              spinner: 'crescent',
              duration: 3000,
              translucent: true,
              backdropDismiss: false
            });

            await loading.present();

            try {
              await this.authService.logout();
              await new Promise(resolve => setTimeout(resolve, 600));
              await loading.dismiss();

              const toast = await this.toastCtrl.create({
                message: 'Signed out successfully',
                duration: 2000,
                color: 'success',
                position: 'top'
              });
              await toast.present();

              this.router.navigate(['/login'], { replaceUrl: true });

            } catch (error) {
              await loading.dismiss();
              const toast = await this.toastCtrl.create({
                message: 'Sign out failed. Please try again.',
                duration: 3000,
                color: 'danger'
              });
              await toast.present();
            }
          }
        }
      ]
    });

    await alert.present();
  }
}