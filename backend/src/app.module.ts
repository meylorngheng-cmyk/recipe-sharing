import { ConfigModule } from '@nestjs/config'
import { Module } from '@nestjs/common'
import { createObserveModule } from '@nestjs/observe'

import { AppController } from './app.controller.js'
import { AppService } from './app.service.js'
import { PrismaModule } from './prisma/prisma.module.js'
import { AuthModule } from './auth/auth.module.js'
import { RecipesModule } from './recipes/recipes.module.js'
import { CategoriesModule } from './categories/categories.module.js'
import { ReviewsModule } from './reviews/reviews.module.js'
import { CollectionsModule } from './collections/collections.module.js'
import { MealPlansModule } from './meal-plans/meal-plans.module.js'
import { UsersModule } from './users/users.module.js'

export const { ObserveModule, ObserveInstrument } = createObserveModule()

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),

    PrismaModule,
    AuthModule,
    RecipesModule,
    CategoriesModule,
    ReviewsModule,
    CollectionsModule,
    MealPlansModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}