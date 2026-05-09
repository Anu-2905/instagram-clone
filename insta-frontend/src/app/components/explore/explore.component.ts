import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './explore.component.html',
  styleUrls: ['./explore.component.css']
})
export class ExploreComponent implements OnInit {

  users: any[] = [];
  currentUser: any;

  constructor(
    private cd: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit() {
    const userData = localStorage.getItem('user');
    this.currentUser = JSON.parse(userData || '{}');

    this.loadUsers();
  }

  // 🔥 LOAD USERS WITH FOLLOW STATUS
  loadUsers() {
    fetch('http://localhost:3000/users-with-follow', {
      headers: {
        'Authorization': localStorage.getItem('token') || ''
      }
    })
    .then(res => res.json())
    .then(data => {

      console.log("USERS 👉", data);

      // ✅ SAFE CHECK
      if (!Array.isArray(data)) {
        console.error("❌ Not array:", data);
        this.users = [];
        return;
      }

      // ✅ IMPORTANT: backend already sends `following`
      this.users = data;

      this.cd.detectChanges();
    })
    .catch(err => {
      console.error("ERROR 👉", err);
    });
  }

  // ❤️ FOLLOW
  follow(user: any) {
    fetch(`http://localhost:3000/follow/${user.id}`, {
      method: 'POST',
      headers: {
        'Authorization': localStorage.getItem('token') || ''
      }
    })
    .then(() => {
      user.following = true; // 🔥 instant UI update
    });
  }

  // ❌ UNFOLLOW
  unfollow(user: any) {
    fetch(`http://localhost:3000/unfollow/${user.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': localStorage.getItem('token') || ''
      }
    })
    .then(() => {
      user.following = false; // 🔥 instant UI update
    });
  }

  // 👤 OPEN USER PROFILE
  openProfile(user: any) {
    this.router.navigate(['/user-profile', user.id]);
  }

}