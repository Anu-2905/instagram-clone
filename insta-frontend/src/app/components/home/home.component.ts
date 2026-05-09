import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {

  posts: any[] = [];
  user: any = null;
  errorMessage = '';

  // 🔥 COMMENTS STATE
  commentsMap: any = {};
  newComment: any = {};

  constructor(
    private router: Router,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!userData || !token) {
      this.router.navigate(['/login']);
      return;
    }

    this.user = JSON.parse(userData);
    this.loadPosts();
  }

  // 📸 POSTS
  loadPosts() {
    const token = localStorage.getItem('token');

    fetch('http://localhost:3000/posts', {
      headers: { 'Authorization': token || '' }
    })
    .then(res => res.json())
    .then(data => {

      this.posts = data.map((post: any) => ({
        ...post,
        liked: false
      }));

      // 🔥 LOAD COMMENTS FOR EACH POST
      this.posts.forEach((post: any) => {
        this.loadComments(post.id);
      });

      this.cd.detectChanges();
    });
  }

  // 💬 GET COMMENTS
  loadComments(postId: number) {
    fetch(`http://localhost:3000/comments/${postId}`, {
      headers: {
        'Authorization': localStorage.getItem('token') || ''
      }
    })
    .then(res => res.json())
    .then(data => {
      this.commentsMap[postId] = data;
      this.cd.detectChanges();
    });
  }

  // ✍️ ADD COMMENT
  addComment(postId: number) {

    const text = this.newComment[postId];

    if (!text) return;

    fetch('http://localhost:3000/comments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': localStorage.getItem('token') || ''
      },
      body: JSON.stringify({
        post_id: postId,
        text: text
      })
    })
    .then(() => {
      this.newComment[postId] = '';
      this.loadComments(postId);
    });
  }

  // ❤️ LIKE
  toggleLike(post: any) {
    post.liked = !post.liked;
  }

  // 🔁 TRACK BY
  trackById(index: number, post: any) {
    return post.id;
  }

  // ➕ NAVIGATE TO UPLOAD
  goToUpload() {
    this.router.navigate(['/upload']);
  }
  goToProfile() {
  this.router.navigate(['/profile']);
  }
  // 🚪 LOGOUT
  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

}