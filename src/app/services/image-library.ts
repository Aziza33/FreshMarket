import { Injectable } from '@angular/core';

export interface ProductImage {
  name: string;
  category: string;
  path: string;
}

@Injectable({
  providedIn: 'root'
})
export class ImageLibraryService {

  private readonly images: ProductImage[] = [

    // FRUITS

    {
      name: 'Pomme Golden',
      category: 'Fruits',
      path: 'images/products/fruits/pomme.png'
    },
    {
      name: 'Avocat Hass',
      category: 'Fruits',
      path: 'images/products/fruits/avocat.png'
    },
    {
      name: 'Orange',
      category: 'Fruits',
      path: 'images/products/fruits/orange.png'
    },
    {
      name: 'Fraise Gariguette',
      category: 'Fruits',
      path: 'images/products/fruits/fraise.png'
    },

    // LEGUMES

    {
      name: 'Carotte',
      category: 'Légumes',
      path: 'images/products/legumes/carotte.png'
    },
    {
      name: 'Tomate cerise',
      category: 'Légumes',
      path: 'images/products/legumes/tomate.png'
    },
    {
      name: 'Courgette',
      category: 'Légumes',
      path: 'images/products/legumes/courgette.png'
    },

    // EPICES ET AROMATES

    {
      name: 'Coriandre fraîche',
      category: 'Épices',
      path: 'images/products/epices/coriandre.png'
    },
    {
      name: 'Curcuma',
      category: 'Épices',
      path: 'images/products/epices/curcuma.png'
    },
    {
      name: 'Cumin',
      category: 'Épices',
      path: 'images/products/epices/cumin.png'
    }

  ];

  // Récupérer toutes les images

  getImages(): ProductImage[] {
    return [...this.images];
  }

  // Récupérer les images par catégorie

  getImagesByCategory(category: string): ProductImage[] {

    if (!category) {
      return this.getImages();
    }

    return this.images.filter(
      image => image.category === category
    );

  }

}