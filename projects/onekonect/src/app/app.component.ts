import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'onekonect';
  selectedChat = 'Alice';

  selectChat(name: string) {
    this.selectedChat = name;
  }

  bobCards = [
    {
      img: 'assets/images/SoapImage2.jpg',
      title: 'Nature Vibes',
      desc: 'A beautiful view of nature.'
    },
    {
      img: 'assets/images/SoapImage24.jpg',
      title: 'Urban Life',
      desc: 'City lights and busy streets.'
    },
    {
      img: 'assets/images/SoapImage29.jpg',
      title: 'Adventure Time',
      desc: 'Exploring the mountains.'
    }
  ];
}
