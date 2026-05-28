import { Component } from '@angular/core';
import { environment } from '../environments/environment';
import { initializeApp } from 'firebase/app';

// Initialize Firebase before Angular loads
initializeApp(environment.firebaseConfig);

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false
})
export class AppComponent {}