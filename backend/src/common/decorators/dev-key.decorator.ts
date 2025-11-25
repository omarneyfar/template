import { SetMetadata } from '@nestjs/common';

export const IS_DEV_KEY = 'isDevKey';
export const DevKey = () => SetMetadata(IS_DEV_KEY, true);
