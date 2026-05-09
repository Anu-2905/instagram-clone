import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {

  user: any;
  posts: any[] = [];
  selectedFile: File | null = null;

  // ✏️ EDIT PROFILE
  editMode = false;
  editName = '';
  editEmail = '';
  errorMessage = '';

  // 🔥 FOLLOW SYSTEM
  followers = 0;
  following = 0;

  constructor(private router: Router) {}

  ngOnInit(): void {
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!userData || !token) {
      this.router.navigate(['/login']);
      return;
    }

    this.user = JSON.parse(userData);

    this.loadMyPosts();
    this.loadFollowData(); // 🔥 load followers
  }

  // 📸 LOAD MY POSTS
  loadMyPosts() {
    fetch('http://localhost:3000/posts', {
      headers: {
        'Authorization': localStorage.getItem('token') || ''
      }
    })
    .then(res => {
      if (!res.ok) throw new Error();
      return res.json();
    })
    .then(data => {
      this.posts = data.filter((p: any) => p.username === this.user.username);
    })
    .catch(() => {
      this.errorMessage = 'Failed to load posts';
    });
  }

  // 🔥 LOAD FOLLOW DATA
  loadFollowData() {
    fetch(`http://localhost:3000/follow/count/${this.user.id}`, {
      headers: {
        'Authorization': localStorage.getItem('token') || ''
      }
    })
    .then(res => {
      if (!res.ok) throw new Error();
      return res.json();
    })
    .then(data => {
      this.followers = data.followers || 0;
      this.following = data.following || 0;
    })
    .catch(() => {
      console.log('Follow API not ready yet');
      this.followers = 0;
      this.following = 0;
    });
  }

  // 📁 SELECT IMAGE (AUTO UPLOAD)
  onFileSelected(event: any) {
    const file = event.target.files[0];

    if (!file || !file.type.startsWith('image/')) {
      this.errorMessage = 'Only image files allowed';
      return;
    }

    this.selectedFile = file;
    this.uploadProfilePic();
  }

  // 🚀 UPLOAD PROFILE PIC
  uploadProfilePic() {

    if (!this.selectedFile) return;

    const formData = new FormData();
    formData.append('image', this.selectedFile);

    fetch('http://localhost:3000/profile/upload', {
      method: 'POST',
      headers: {
        'Authorization': localStorage.getItem('token') || ''
      },
      body: formData
    })
    .then(res => {
      if (!res.ok) throw new Error();
      return res.json();
    })
    .then(data => {
      this.user.profilePic = data.profilePic;

      // ✅ update localStorage
      localStorage.setItem('user', JSON.stringify(this.user));

      this.errorMessage = '';
    })
    .catch(() => {
      this.errorMessage = 'Profile upload failed';
    });
  }

  // ✏️ ENABLE EDIT MODE
  enableEdit() {
    this.editMode = true;
    this.editName = this.user.fullName;
    this.editEmail = this.user.email;
  }

  // ❌ CANCEL EDIT
  cancelEdit() {
    this.editMode = false;
    this.errorMessage = '';
  }

  // 💾 SAVE PROFILE
  saveProfile() {

    if (!this.editName || !this.editEmail) {
      this.errorMessage = 'All fields required';
      return;
    }

    fetch('http://localhost:3000/profile/update', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': localStorage.getItem('token') || ''
      },
      body: JSON.stringify({
        fullName: this.editName,
        email: this.editEmail
      })
    })
    .then(res => {
      if (!res.ok) throw new Error();
      return res.json();
    })
    .then(data => {

      this.user.fullName = data.fullName;
      this.user.email = data.email;

      localStorage.setItem('user', JSON.stringify(this.user));

      this.editMode = false;
      this.errorMessage = '';
    })
    .catch(() => {
      this.errorMessage = 'Update failed';
    });
  }

  // 🚪 LOGOUT
  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

}