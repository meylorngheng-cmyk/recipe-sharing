
import { Module } from '@nestjs/common'

import { CollectionsController } from './collections.controller.js'
import { CollectionsService } from './collections.service.js'
import { AuthModule } from '../auth/auth.module.js'

@Module({
  imports: [AuthModule],
  controllers: [CollectionsController],
  providers: [CollectionsService],
})
export class CollectionsModule {}
