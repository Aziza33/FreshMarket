import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Category } from '../models/category';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  // Injection de HttpClient pour communiquer avec JSON Server
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:3000/categories';

  // Signal privé contenant les catégories
  private readonly categoriesSignal = signal<Category[]>([]);

  // Signal public en lecture seule, accessible aux composants
  readonly categories = this.categoriesSignal.asReadonly();

  // READ : récupérer toutes les catégories
  getCategories(): Observable<Category[]> {

    return this.http.get<Category[]>(this.apiUrl).pipe(

      // Synchroniser le signal avec les données de l'API
      tap(categories => this.categoriesSignal.set(categories))

    );
  }

  // READ : récupérer une catégorie par son identifiant
  getCategoryById(id: string): Observable<Category> {

    return this.http.get<Category>(`${this.apiUrl}/${id}`);

  }

  // CREATE : ajouter une catégorie
  addCategory(category: Omit<Category, 'id'>): Observable<Category> {

    return this.http.post<Category>(this.apiUrl, category).pipe(

      // Ajouter la nouvelle catégorie au signal partagé
      tap(newCategory => {

        this.categoriesSignal.update(categories => [
          ...categories,
          newCategory
        ]);

      })

    );
  }

  // UPDATE : modifier une catégorie
  updateCategory(
    id: string,
    category: Partial<Category>
  ): Observable<Category> {

    return this.http.patch<Category>(
      `${this.apiUrl}/${id}`,
      category
    ).pipe(

      // Remplacer uniquement la catégorie modifiée
      tap(updatedCategory => {

        this.categoriesSignal.update(categories =>
          categories.map(item =>
            item.id === id ? updatedCategory : item
          )
        );

      })

    );
  }

  // DELETE : supprimer une catégorie
  deleteCategory(id: string): Observable<void> {

    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(

      // Retirer la catégorie supprimée du signal partagé
      tap(() => {

        this.categoriesSignal.update(categories =>
          categories.filter(category => category.id !== id)
        );

      })

    );
  }
}