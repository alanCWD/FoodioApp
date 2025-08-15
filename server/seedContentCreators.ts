/**
 * Seed data for Victoria food scene content creators
 */

import { db } from './db.js';
import { contentCreators } from '../shared/schema.js';

export const victoriaContentCreators = [
  {
    cityCode: 'victoria',
    displayName: 'Victoria Food Scene',
    instagramHandle: '@victoriafoodscene',
    instagramUrl: 'https://www.instagram.com/victoriafoodscene/',
    profileImageUrl: '/attached_assets/victoria food scene_1754969211138.jpg',
    bio: 'Showcasing Victoria\'s incredible food scene, one bite at a time',
    creatorType: 'foodie',
    followerCount: 15200,
    postCount: 1840,
    isVerified: true,
    isFeatured: true,
    sortOrder: 1,
  },
  {
    cityCode: 'victoria',
    displayName: 'Victoria Taste Buds',
    instagramHandle: '@victoriatastebuds',
    instagramUrl: 'https://www.instagram.com/victoriatastebuds/',
    profileImageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=150&h=150&fit=crop&crop=face',
    bio: 'Food lovers exploring Victoria\'s culinary gems',
    creatorType: 'foodie',
    followerCount: 8900,
    postCount: 920,
    isVerified: false,
    isFeatured: true,
    sortOrder: 2,
  },
  {
    cityCode: 'victoria',
    displayName: 'Don Genova',
    instagramHandle: '@dongenova',
    instagramUrl: 'https://www.instagram.com/dongenova/',
    profileImageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    bio: 'Victoria food blogger and culinary explorer',
    creatorType: 'blogger',
    followerCount: 6200,
    postCount: 580,
    isVerified: false,
    isFeatured: true,
    sortOrder: 3,
  },
  {
    cityCode: 'victoria',
    displayName: 'Chef Tom Moore',
    instagramHandle: '@chef_tom_moore',
    instagramUrl: 'https://www.instagram.com/chef_tom_moore/',
    profileImageUrl: 'https://images.unsplash.com/photo-1583394293214-28ded15ee548?w=150&h=150&fit=crop&crop=face',
    bio: 'Professional chef showcasing Victoria\'s local ingredients',
    creatorType: 'chef',
    followerCount: 12500,
    postCount: 740,
    isVerified: true,
    isFeatured: true,
    sortOrder: 4,
  },
  {
    cityCode: 'victoria',
    displayName: 'Flavour Trails',
    instagramHandle: '@flavourtrails',
    instagramUrl: 'https://www.instagram.com/flavourtrails/',
    profileImageUrl: 'https://images.unsplash.com/photo-1494790108755-2616c0763c9c?w=150&h=150&fit=crop&crop=face',
    bio: 'Culinary adventures across Vancouver Island',
    creatorType: 'author',
    followerCount: 9800,
    postCount: 650,
    isVerified: false,
    isFeatured: true,
    sortOrder: 5,
  }
];

export async function seedContentCreators() {
  try {
    console.log('Seeding Victoria content creators...');
    
    for (const creator of victoriaContentCreators) {
      await db.insert(contentCreators)
        .values(creator)
        .onConflictDoNothing();
    }
    
    console.log('✅ Victoria content creators seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding content creators:', error);
  }
}