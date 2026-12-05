import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CategoryService } from '../../services/category';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css'
})
export class Footer {

  // Injection du service de gestion des catégories
  private readonly categoryService = inject(CategoryService);

  // Réutiliser le signal partagé avec la Navbar
  // Les catégories sont automatiquement actualisées après un CRUD
  readonly categories = this.categoryService.categories;

  // Récupérer automatiquement l'année actuelle
  readonly currentYear = new Date().getFullYear();

}