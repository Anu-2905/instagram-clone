import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {

  username = '';
  password = '';
  errorMessage = '';

  constructor(private router: Router) {}

  onLogin() {

    console.log("SENDING 👉", this.username, this.password); // 🔥 DEBUG

    if (!this.username || !this.password) {
      this.errorMessage = 'Please enter username and password';
      return;
    }

    fetch('http://localhost:3000/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: this.username.trim(),
        password: this.password.trim()
      })
    })
    .then(async res => {
      const data = await res.json();

      console.log("RAW RESPONSE 👉", data); // 🔥 DEBUG

      if (!res.ok) {
        throw new Error(data.message || 'Login failed');
      }

      return data;
    })
    .then(data => {

      // 🔥 THIS IS WHAT YOU WANTED
      console.log("LOGIN RESPONSE 👉", data);

      // ✅ store token + user
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      console.log("TOKEN STORED 👉", localStorage.getItem('token')); // 🔥 DEBUG

      this.errorMessage = '';

      // ✅ redirect
      this.router.navigate(['/home']);
    })
    .catch(err => {
      console.error("LOGIN ERROR 👉", err.message);
      this.errorMessage = err.message;
    });
  }
}