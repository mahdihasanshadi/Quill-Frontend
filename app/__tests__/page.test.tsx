import { render, screen } from '@testing-library/react';
import HomePage from '../page';

describe('HomePage', () => {
  it('renders without throwing', () => {
    render(<HomePage />);
    expect(screen.getByText('Quill')).toBeInTheDocument();
  });
});
