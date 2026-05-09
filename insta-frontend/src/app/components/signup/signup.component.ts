import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [FormsModule, RouterModule, CommonModule],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {

  fullName = '';
  username = '';
  email = '';
  password = '';
  errorMessage = '';

  onSignup() {

  if (!this.fullName || !this.username || !this.email || !this.password) {
    alert('All fields required');
    return;
  }

  fetch('http://localhost:3000/signup', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      fullName: this.fullName,
      username: this.username,
      email: this.email,
      password: this.password
    })
  })
  .then(res => res.json())
  .then(data => {
    console.log(data);
    alert('Signup success');
  });
}
}