export type ShopMenuAction =
  | { type: 'category'; category: string; query?: string }
  | { type: 'product'; productId: string }
  | { type: 'pet'; pet: string }
  | { type: 'section'; selector: string }
  | { type: 'appointments' };

export type ShopMenuLink = { label: string; action: ShopMenuAction };
export type ShopMenuGroup = { title: string; image?: string; links: ShopMenuLink[] };
export type ShopMenuConfig = {
  id: string;
  label: string;
  heading: string;
  description: string;
  cta: string;
  action: ShopMenuAction;
  introImage?: string;
  groups: ShopMenuGroup[];
};

const category = (name: string, query?: string): ShopMenuAction => ({ type: 'category', category: name, query });
const product = (productId: string): ShopMenuAction => ({ type: 'product', productId });
const pet = (name: string): ShopMenuAction => ({ type: 'pet', pet: name });
const link = (label: string, action: ShopMenuAction): ShopMenuLink => ({ label, action });

export const shopMenus: ShopMenuConfig[] = [
  {
    id: 'pets', label: 'Pets', heading: 'Explore Pets', description: 'Find your perfect companion at PetMeta.',
    cta: 'Shop All Pets', action: {type:'pet',pet:'all'}, introImage: '/navbar/pets/dog-and-cat.webp', groups: [
      { title: 'Dogs', image: '/navbar/pets/dogs.webp', links: [link('All Dog Breeds', pet('dog')), link('Dog Food', category('food', 'dog food')), link('Dog Accessories', category('accessories', 'dog')), link('Dog Toys', product('toy'))] },
      { title: 'Cats', image: '/navbar/pets/cats.webp', links: [link('All Cat Breeds', pet('cat')), link('Cat Food', category('food', 'cat food')), link('Cat Accessories', category('accessories', 'cat')), link('Cat Toys', product('cat-toy'))] },
      { title: 'Other Pets', image: '/navbar/pets/other-pets.webp', links: [link('Rabbits', pet('rabbit')), link('Birds', pet('bird')), link('Fish', pet('fish')), link('Tortoises', pet('tortoise'))] },
      { title: 'Care & Comfort', image: '/navbar/pets/care-and-comfort.webp', links: [link('Grooming', category('grooming')), link('Veterinary Care', category('vet')), link('Health & Wellness', category('health')), link('My Appointments', { type: 'appointments' })] },
    ],
  },
  {
    id: 'food', label: 'Food', heading: 'Explore Pet Food', description: 'Everyday meals and little rewards.',
    cta: 'Shop Pet Food', action: category('food'), groups: [
      { title: 'Dog food', image: '/navbar/food/dog-food.webp', links: [link('Chicken & rice dog food', product('food-dog')), link('Training treats', product('treats'))] },
      { title: 'Cat food', image: '/navbar/food/cat-food.webp', links: [link('Salmon recipe cat food', product('food-cat')), link('Gentle kitten recipe', product('kitten-food'))] },
      { title: 'Treats & young pets', image: '/navbar/food/treats-and-young-pets.webp', links: [link('Dog training treats', product('treats')), link('Kitten food', product('kitten-food'))] },
    ],
  },
  {
    id: 'accessories', label: 'Accessories', heading: 'Explore Accessories', description: 'Useful finds for life together.',
    cta: 'Shop Accessories', action: category('accessories'), groups: [
      { title: 'Walk & travel', image: '/navbar/accessories/walk-and-travel.webp', links: [link('Classic walk collar', product('collar')), link('Adventure harness', product('harness')), link('Travel water bottle', product('bottle'))] },
      { title: 'Dining', image: '/navbar/accessories/dining.webp', links: [link('Ceramic dining duo', product('bowls')), link('Shop food', category('food'))] },
      { title: 'At home', image: '/navbar/accessories/at-home.webp', links: [link('Scratch lounge', product('scratch')), link('Play bundle', product('toy'))] },
    ],
  },
  {
    id: 'grooming', label: 'Grooming', heading: 'Pet Grooming', description: 'Fresh fur and gentle care.',
    cta: 'Explore Grooming', action: category('grooming'), groups: [
      { title: 'Book a service', image: '/navbar/grooming/book-a-service.webp', links: [link('Bath & brush', category('grooming')), link('Haircut & nail care', category('grooming'))] },
      { title: 'Brushes & combs', image: '/navbar/grooming/brushes-and-combs.webp', links: [link('Soft-touch grooming brush', product('brush')), link('Quick-dry bath kit', product('towel'))] },
      { title: 'Bath care', image: '/navbar/grooming/bath-care.webp', links: [link('Oat & aloe shampoo', product('shampoo')), link('Explore groomers', category('grooming'))] },
    ],
  },
  {
    id: 'vet', label: 'Veterinary', heading: 'Veterinary Care', description: 'Find nearby professional care.',
    cta: 'Find Veterinary Care', action: category('vet'), groups: [
      { title: 'Clinics', image: '/navbar/vet/clinics.webp', links: [link('Find veterinary hospitals', category('vet')), link('Explore nearby clinics', category('vet'))] },
      { title: 'Appointments', image: '/navbar/vet/appointments.webp', links: [link('Book a consultation', category('vet')), link('My appointments', { type: 'appointments' })] },
      { title: 'Pet health', image: '/navbar/vet/pet-health.webp', links: [link('Care essentials', product('care')), link('Daily wellness blend', product('wellness'))] },
    ],
  },
  {
    id: 'toys', label: 'Toys', heading: 'Pet Toys', description: 'More play for every personality.',
    cta: 'Shop Toys', action: category('accessories', 'play'), groups: [
      { title: 'Dog play', image: '/navbar/toys/dog-play.webp', links: [link('Everyday play bundle', product('toy'))] },
      { title: 'Cat play', image: '/navbar/toys/cat-play.webp', links: [link('Little hunter play set', product('cat-toy'))] },
      { title: 'Scratch & explore', image: '/navbar/toys/scratch-and-explore.webp', links: [link('Scratch lounge', product('scratch')), link('All accessories', category('accessories'))] },
    ],
  },
  {
    id: 'health', label: 'Health & Wellness', heading: 'Pet Health & Wellness', description: 'Daily support and thoughtful essentials.',
    cta: 'Explore Pet Wellness', action: category('health'), groups: [
      { title: 'Daily wellness', image: '/navbar/health/daily-wellness.webp', links: [link('Daily wellness blend', product('wellness'))] },
      { title: 'Care essentials', image: '/navbar/health/care-essentials.webp', links: [link('Everyday care essentials', product('care'))] },
      { title: 'Grooming care', image: '/navbar/health/grooming-care.webp', links: [link('Oat & aloe shampoo', product('shampoo')), link('Soft-touch brush', product('brush'))] },
    ],
  },
  {
    id: 'offers', label: 'Offers', heading: 'Latest Offers', description: 'Current picks from the PetMeta catalog.',
    cta: 'View All Offers', action: category('offers'), groups: [
      { title: 'Bomb Deals', image: '/navbar/offers/bomb-deals.webp', links: [link('Reveal current deals', { type: 'section', selector: '.bomb-deals' })] },
      { title: 'Deals of the day', image: '/navbar/offers/deals-of-the-day.webp', links: [link('See daily deals', { type: 'section', selector: '.daily-deals' })] },
      { title: 'Current offers', image: '/navbar/offers/current-offers.webp', links: [link('Travel water bottle', product('bottle')), link('Adventure harness', product('harness'))] },
    ],
  },
];
