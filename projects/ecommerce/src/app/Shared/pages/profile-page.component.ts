import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="profile-container">
    <!-- Header -->
    <header class="profile-header">
      <h2 class="text-lg font-semibold">Profile</h2>
    </header>

    <!-- Content -->
    <main class="profile-content">
      <div class="content-inner">
        <form (ngSubmit)="saveProfile()" #profileForm="ngForm" class="space-y-4 form-top">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm mb-1">First name</label>
              <input name="firstName" [(ngModel)]="profile.firstName" (ngModelChange)="onFieldChange()" class="w-full border rounded px-3 py-2 text-sm" />
            </div>
            <div>
              <label class="block text-sm mb-1">Last name</label>
              <input name="lastName" [(ngModel)]="profile.lastName" (ngModelChange)="onFieldChange()" class="w-full border rounded px-3 py-2 text-sm" />
            </div>

            <div class="col-span-2">
              <label class="block text-sm mb-1">Mobile Number</label>
              <div class="flex gap-2">
                <select name="countryCode" [(ngModel)]="profile.countryCode" (ngModelChange)="onFieldChange()" class="border rounded px-3 py-2 text-sm w-28">
                  <option value="+1">+1</option>
                  <option value="+44">+44</option>
                  <option value="+91">+91</option>
                </select>
                <input name="mobile" [(ngModel)]="profile.mobile" (ngModelChange)="onFieldChange()" class="flex-1 border rounded px-3 py-2 text-sm" />
              </div>
            </div>

            <div class="col-span-2">
              <label class="block text-sm mb-1">Email Id</label>
              <input name="email" [(ngModel)]="profile.email" (ngModelChange)="onFieldChange()" class="w-full border rounded px-3 py-2 text-sm" />
            </div>

            <div class="col-span-2 flex items-start gap-4">
              <div class="flex-1">
                <label class="block text-sm mb-1">Password</label>
                <div class="flex items-center gap-3">
                  <!-- Password and Confirm fields share equal width when changingPassword is true -->
                  <input name="password" [(ngModel)]="profile.password" type="password" readonly class="flex-1 border rounded px-3 py-2 text-sm bg-gray-50" />
                  <input *ngIf="changingPassword" name="confirmPassword" [(ngModel)]="confirmPassword" placeholder="Confirm Password" class="flex-1 border rounded px-3 py-2 text-sm" />

                  <!-- Button area on the right, fixed width -->
                  <div class="w-44 flex-shrink-0 text-right">
                    <button type="button" *ngIf="!changingPassword" (click)="startChangePassword()" class="bg-blue-600 text-white px-3 py-2 rounded text-sm">Change Password</button>

                    <div *ngIf="changingPassword" class="flex flex-col items-end gap-2">
                      <button type="button" (click)="savePassword()" class="bg-green-600 text-white px-3 py-2 rounded text-sm">Save Password</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>

        <!-- flexible spacer pushes footer to bottom when there's extra space -->
        <div class="content-spacer"></div>
      </div>
    </main>

    <!-- Footer -->
    <footer class="profile-footer">
      <div class="flex items-center gap-3">
        <button type="button" (click)="cancelChanges()" [disabled]="!hasChanges" class="px-4 py-2 border rounded text-sm bg-gray-100">Cancel</button>
        <button type="button" (click)="saveProfile()" [disabled]="!hasChanges" class="px-4 py-2 bg-blue-600 text-white rounded text-sm">Save Profile</button>
      </div>
    </footer>
  </div>
  `,
  styles: [
    `:host { display: block; height: 100%; min-height: 0; }
    .profile-container { height: 100%; min-height: 0; display: flex; flex-direction: column; background: #fff; border-radius: 0.375rem; box-shadow: 0 1px 3px rgba(0,0,0,0.06); }
    .profile-header { padding: 1rem 1.5rem; border-bottom: 1px solid #e5e7eb; flex: 0 0 auto; background: #f1f5ff; }
    .profile-content { padding: 1.5rem; flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
    .content-inner { display: flex; flex-direction: column; height: 100%; }
    .form-top { flex: 0 0 auto; }
    .content-spacer { flex: 1 1 auto; }
    .profile-footer { padding: 0.75rem 1.5rem; border-top: 1px solid #e5e7eb; flex: 0 0 auto; display: flex; align-items: center; }
    `
  ]
})
export class ProfilePageComponent {
  originalProfile = {
    firstName: 'John',
    lastName: 'Doe',
    countryCode: '+1',
    mobile: '1234567890',
    email: 'john.doe@example.com',
    password: '********'
  };

  profile = { ...this.originalProfile };
  changingPassword = false;
  confirmPassword = '';
  hasChanges = false;

  onFieldChange() {
    const { firstName, lastName, countryCode, mobile, email } = this.profile as any;
    this.hasChanges = (
      firstName !== this.originalProfile.firstName ||
      lastName !== this.originalProfile.lastName ||
      countryCode !== this.originalProfile.countryCode ||
      mobile !== this.originalProfile.mobile ||
      email !== this.originalProfile.email
    );
  }

  startChangePassword() {
    this.changingPassword = true;
  }

  savePassword() {
    if (!this.confirmPassword) return;
    this.profile.password = '********';
    this.confirmPassword = '';
    this.changingPassword = false;
  }

  saveProfile() {
    if (!this.hasChanges) return;
    this.originalProfile = { ...this.profile };
    this.hasChanges = false;
  }

  cancelChanges() {
    this.profile = { ...this.originalProfile };
    this.hasChanges = false;
    this.changingPassword = false;
    this.confirmPassword = '';
  }
}
