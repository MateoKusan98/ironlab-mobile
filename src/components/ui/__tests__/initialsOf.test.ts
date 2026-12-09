import { initialsOf } from '../UserAvatar';

describe('initialsOf', () => {
  it('takes the first letter of the first two names', () => {
    expect(initialsOf('mateo kusan')).toBe('MK');
    expect(initialsOf('Ana Marija Horvat')).toBe('AM');
  });

  it('ignores double spaces between names', () => {
    expect(initialsOf('Mateo  Kusan')).toBe('MK');
  });

  it('shows "?" rather than an empty circle when there is no name', () => {
    expect(initialsOf('')).toBe('?');
    expect(initialsOf(null)).toBe('?');
  });
});
