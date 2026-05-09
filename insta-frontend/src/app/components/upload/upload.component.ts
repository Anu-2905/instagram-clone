import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './upload.component.html',
  styleUrls: ['./upload.component.css']
})
export class UploadComponent {

  caption = '';
  selectedFile: File | null = null;
  errorMessage = '';

  constructor(private router: Router) {}

  // 📁 SELECT IMAGE
  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  // 🚀 UPLOAD POST
  uploadPost() {

    if (!this.caption || !this.selectedFile) {
      this.errorMessage = 'Caption and image required';
      return;
    }

    const formData = new FormData();
    formData.append('caption', this.caption);
    formData.append('image', this.selectedFile);

    fetch('http://localhost:3000/posts', {
      method: 'POST',
      headers: {
        'Authorization': localStorage.getItem('token') || ''
      },
      body: formData
    })
    .then(async res => {

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Upload failed');
      }

      return data;
    })
    .then(data => {
      console.log("UPLOAD SUCCESS 👉", data);

      this.router.navigate(['/home']);
    })
    .catch(err => {
      console.error(err);
      this.errorMessage = err.message;
    });
  }

}