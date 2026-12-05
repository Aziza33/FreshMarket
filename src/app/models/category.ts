// Interface définissant la structure d'une catégorie
export interface Category {
  id: string;          // Identifiant unique de la catégorie
  name: string;        // Nom de la catégorie
  description: string; // Description de la catégorie
  image: string;       // Chemin ou URL de l'image
}