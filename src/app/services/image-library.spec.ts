import { TestBed } from '@angular/core/testing';

import { ImageLibrary } from './image-library';

describe('ImageLibrary', () => {
  let service: ImageLibrary;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ImageLibrary);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
