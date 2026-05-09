import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class PostService {

  API = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  // 🔐 TOKEN HEADER
  getHeaders() {
    return {
      headers: {
        Authorization: localStorage.getItem('token') || ''
      }
    };
  }

  // 📸 GET POSTS
  getPosts() {
    return this.http.get(`${this.API}/posts`, this.getHeaders());
  }

  // ➕ CREATE POST (UPLOAD)
  createPost(formData: any) {
    return this.http.post(`${this.API}/posts`, formData, this.getHeaders());
  }

  // ❤️ LIKE POST
  likePost(id: number) {
    return this.http.put(`${this.API}/posts/like/${id}`, {}, this.getHeaders());
  }

  // 💬 GET COMMENTS
  getComments(postId: number) {
    return this.http.get(`${this.API}/comments/${postId}`, this.getHeaders());
  }

  // 💬 ADD COMMENT
  addComment(data: any) {
    return this.http.post(`${this.API}/comments`, data, this.getHeaders());
  }
}