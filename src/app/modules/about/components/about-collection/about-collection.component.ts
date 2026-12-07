import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { CategoryNode } from '../../../../core/models';

interface CollectionCard {
  key: 'furniture' | 'woodAndIron' | 'ironwork';
  image: { avif: string; webp: string; jpg: string; src: string };
  category: CategoryNode | undefined;
}

const CARD_KEYS: CollectionCard['key'][] = ['furniture', 'woodAndIron', 'ironwork'];

// Photos exist at 480w and 800w in AVIF, WebP and JPG: `assets/images/photos/<name>-<width>.<ext>`.
const CARD_IMAGES: Record<CollectionCard['key'], string> = {
  furniture: 'collection-furniture',
  woodAndIron: 'collection-wood-iron',
  ironwork: 'collection-ironwork',
};

const PHOTO_WIDTHS = [480, 800];

function photoSrcset(name: string, ext: 'avif' | 'webp' | 'jpg'): string {
  return PHOTO_WIDTHS.map((width) => `assets/images/photos/${name}-${width}.${ext} ${width}w`).join(', ');
}

// Backend category slugs differ from the card keys (kebab-case).
const CARD_SLUGS: Record<CollectionCard['key'], string> = {
  furniture: 'furniture',
  woodAndIron: 'wood-and-iron',
  ironwork: 'ironwork',
};

@Component({
  selector: 'app-about-collection',
  templateUrl: './about-collection.component.html',
  styleUrl: './about-collection.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutCollectionComponent {
  private _categories: CategoryNode[] = [];

  cards: CollectionCard[] = this.buildCards();

  @Input()
  set categories(value: CategoryNode[]) {
    this._categories = value;
    this.cards = this.buildCards();
  }

  get categories(): CategoryNode[] {
    return this._categories;
  }

  queryParamsFor(card: CollectionCard): { categoryId: number } | null {
    return card.category ? { categoryId: card.category.id } : null;
  }

  private buildCards(): CollectionCard[] {
    const bySlug = new Map(this._categories.map((category) => [category.slug, category]));
    return CARD_KEYS.map((key) => {
      const category = bySlug.get(CARD_SLUGS[key]);
      const name = CARD_IMAGES[key];
      const image = {
        avif: photoSrcset(name, 'avif'),
        webp: photoSrcset(name, 'webp'),
        jpg: photoSrcset(name, 'jpg'),
        src: `assets/images/photos/${name}-800.jpg`,
      };
      return { key, image, category };
    });
  }
}
