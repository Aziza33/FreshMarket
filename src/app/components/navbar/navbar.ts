import {
  Component,
  inject,
  signal,
  computed,
  HostListener,
  OnInit
} from '@angular/core';

import {
  Router,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { FormsModule } from '@angular/forms';

import { AuthService } from '../../services/auth';
import { CategoryService } from '../../services/category';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-navbar',
  imports: [
    RouterLink,
    RouterLinkActive,
    FormsModule
  ],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar implements OnInit {

  // INJECTION DES SERVICES

  private readonly router = inject(Router);
  private readonly categoryService = inject(CategoryService);
  private readonly cartService = inject(CartService);

  readonly authService = inject(AuthService);

  // PANIER

  readonly cartCount = this.cartService.totalProducts;
  readonly cartTotal = this.cartService.totalPrice;

  // RECHERCHE

  searchTerm = '';

  // ETATS DES MENUS

  readonly menuOpen = signal(false);
  readonly accountMenuOpen = signal(false);

  // AUTHENTIFICATION

  readonly currentUser = this.authService.currentUser;
  readonly isLoggedIn = this.authService.isLoggedIn;
  readonly isAdmin = this.authService.isAdmin;

  // CATEGORIES DYNAMIQUES

  readonly categories = this.categoryService.categories;
  readonly categoriesError = signal('');

  // INITIALES DE L'UTILISATEUR

  readonly initials = computed(() => {

    const user = this.currentUser();

    if (!user) {
      return '';
    }

    return (
      user.firstName.charAt(0) +
      user.lastName.charAt(0)
    ).toUpperCase();

  });

  // INITIALISATION

  ngOnInit(): void {

    this.loadCategories();

  }

  // CHARGEMENT DES CATEGORIES

  loadCategories(): void {

    this.categoriesError.set('');

    this.categoryService.getCategories().subscribe({

      error: () => {

        this.categoriesError.set(
          'Impossible de charger les catégories.'
        );

      }

    });

  }

  // MENU MOBILE

  toggleMenu(): void {

    this.menuOpen.update(value => !value);
    this.accountMenuOpen.set(false);

  }

  closeMenu(): void {

    this.menuOpen.set(false);
    this.accountMenuOpen.set(false);

  }

  // MENU UTILISATEUR

  toggleAccountMenu(event: Event): void {

    event.stopPropagation();

    this.accountMenuOpen.update(value => !value);
    this.menuOpen.set(false);

  }

  closeAccountMenu(): void {

    this.accountMenuOpen.set(false);

  }

  // FERMER LE MENU EN CLIQUANT A L'EXTERIEUR

  @HostListener('document:click')
  onDocumentClick(): void {

    this.closeAccountMenu();

  }

  // FERMER LES MENUS AVEC ECHAP

  @HostListener('document:keydown.escape')
  onEscape(): void {

    this.closeMenu();

  }

  // RECHERCHE DE PRODUITS

  searchProducts(): void {

    this.router.navigate(['/products'], {
      queryParams: {
        search: this.searchTerm.trim() || null
      }
    });

    this.closeMenu();

  }

  // DECONNEXION

  logout(): void {

    this.authService.logout();

    this.closeMenu();

    this.router.navigate(['/']);

  }

}