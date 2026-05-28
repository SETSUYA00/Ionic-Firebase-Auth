import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { LoadingController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: false
})
export class RegisterPage implements OnInit {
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
    this.clearFields();
  }

  ionViewWillEnter() {
    this.clearFields();
  }

  clearFields() {
    this.email = '';
    this.password = '';
    this.showPassword = false;
  }

  async register() {
    if (!this.email || !this.password) {
      this.showToast('Please fill all fields', 'warning');
      return;
    }

    if (this.password.length < 6) {
      this.showToast('Password must be at least 6 characters', 'warning');
      return;
    }

    const loading = await this.loadingCtrl.create({ 
      message: 'Creating account...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      await this.authService.register(this.email, this.password);
      await loading.dismiss();
      this.showToast('Account created successfully', 'success');
      setTimeout(() => this.router.navigate(['/login']), 600);
    } catch (error: any) {
      await loading.dismiss();
      
      if (error.code === 'auth/email-already-in-use') {
        this.showToast('Email already registered. Please sign in instead.', 'warning');
        setTimeout(() => this.router.navigate(['/login']), 1500);
      } else {
        this.showToast(error.message || 'Account creation failed', 'danger');
      }
    }
  }

  async continueWithGoogle() {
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