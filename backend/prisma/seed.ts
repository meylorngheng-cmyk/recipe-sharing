
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const recipes = [
  {
    title: 'Korean Chili Tofu Salad',
    description: 'A fresh salad with tofu and vegetables.',
    categoryId: 1,
    ingredients: ['Tofu', 'Lettuce', 'Carrot', 'Kimchi'],
    instructions: [
      'Prepare and wash the vegetables.',
      'Cut the tofu into small pieces.',
      'Mix everything together and serve.',
    ],
    preparationTime: 15,
    cookingTime: 10,
  },
  {
    title: 'Grilled Chicken',
    description: 'Delicious grilled chicken with fresh herbs.',
    categoryId: 2,
    ingredients: ['Chicken', 'Garlic', 'Salt', 'Pepper'],
    instructions: [
      'Prepare the chicken.',
      'Season with garlic, salt and pepper.',
      'Cook until fully cooked and serve.',
    ],
    preparationTime: 20,
    cookingTime: 30,
  },
  {
    title: 'Pancakes',
    description: 'Soft and fluffy pancakes for breakfast.',
    categoryId: 3,
    ingredients: ['Flour', 'Milk', 'Eggs', 'Sugar'],
    instructions: [
      'Mix all ingredients.',
      'Pour the mixture into a pan.',
      'Cook both sides until golden.',
    ],
    preparationTime: 10,
    cookingTime: 15,
  },
];

async function main() {
  for (const recipe of recipes) {
    await prisma.recipe.upsert({
      where: {
        id: recipes.indexOf(recipe) + 1,
      },
      update: {},
      create: {
        userId: 2,
        categoryId: recipe.categoryId,
        title: recipe.title,
        description: recipe.description,
        ingredients: recipe.ingredients,
        instructions: recipe.instructions.join('\n'),
        preparationTime: recipe.preparationTime,
        cookingTime: recipe.cookingTime,
        isPublished: true,
      },
    });
  }

  console.log('Successfully seeded 3 recipes!');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
