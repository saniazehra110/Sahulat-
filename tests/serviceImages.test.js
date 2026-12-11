import assert from 'node:assert/strict';
import test from 'node:test';
import { getServiceImageCandidates } from '../src/lib/serviceImages.js';

test('service imageUrl takes precedence over category imagery', () => {
  assert.deepEqual(
    getServiceImageCandidates({
      imageUrl: 'https://cdn.example.test/service.jpg',
      categoryName: 'Plumbing',
    }),
    [
      'https://cdn.example.test/service.jpg',
      '/images/service-plumbing.jpg',
    ]
  );
});

test('missing service photos use only the matching existing category image', () => {
  assert.deepEqual(
    getServiceImageCandidates({ categoryName: 'Cleaning' }),
    ['/images/service-home-cleaning.jpg']
  );
});

test('legacy image field is recognized and unknown categories get no unrelated image', () => {
  assert.deepEqual(
    getServiceImageCandidates({ image: '/images/service-electrical.jpg' }),
    ['/images/service-electrical.jpg']
  );
  assert.deepEqual(
    getServiceImageCandidates({ categoryName: 'Unmapped service' }),
    []
  );
});
