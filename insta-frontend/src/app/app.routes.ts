import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { SignupComponent } from './components/signup/signup.component';
import { HomeComponent } from './components/home/home.component';
import { UploadComponent } from './components/upload/upload.component';
import { authGuard } from './auth.guard';
import { ProfileComponent} from './components/profile/profile.component';
import { ExploreComponent } from './components/explore/explore.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },

  // only ONE home route
  { path: 'home', component: HomeComponent, canActivate: [authGuard] },

  // upload route
  { path: 'upload', component: UploadComponent, canActivate: [authGuard] },

  //profile route
  {path:'profile',component:ProfileComponent},

  //explore route
  {path:'explore',component:ExploreComponent}
];