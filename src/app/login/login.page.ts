import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { LoadingController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false
})
export class LoginPage implements OnInit {
  email: string = '';
  password: string = '';
  showPassword: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {
    // Clear fields every time login page loads
    this.clearFields();
  }

  // Also clear when view enters (handles back navigation)
  ionViewWillEnter() {
    this.clearFields();
  }

  clearFields() {
    this.email = '';
    this.password = '';
    this.showPassword = false;
  }

  async login() {
    if (!this.email || !this.password) {
      this.showToast('Please fill all fields', 'warning');
      return;
    }

    const loading = await this.loadingCtrl.create({ 
      message: 'Signing in...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      await this.authService.login(this.email, this.password);
      await loading.dismiss();
      this.showToast('Successfully signed in', 'success');
      setTimeout(() => this.router.navigate(['/home']), 600);
    } catch (error: any) {
      await loading.dismiss();
      
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        this.showToast('No account found with this email. Please create one.', 'warning');
      } else if (error.code === 'auth/wrong-password') {
        this.showToast('Incorrect password', 'danger');
      } else {
        this.showToast(error.message || 'Sign in failed', 'danger');
      }
    }
  }

  async googleSignIn() {
    const loading = await this.loadingCtrl.create({ 
      message: 'Continuing with Google...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const result = await this.authService.googleSignIn();
      await loading.dismiss();
      
      const user = result.user || result;
      
      this.showToast('Successfully signed in with Google', 'success');
      setTimeout(() => this.router.navigate(['/home']), 700);
    } catch (error: any) {
      await loading.dismiss();
      console.error('Google Sign-In Error:', error);
      
      if (error.code === 'auth/popup-closed-by-user') return;
      this.showToast('Google sign in failed. Please try again.', 'danger');
    }
  }

  async showToast(message: string, color: string = 'success') {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 4000,
      position: 'top',
      color: color,
      cssClass: 'github-toast',
      buttons: [{ text: '✕', role: 'cancel' }]
    });
    await toast.present();
  }
}