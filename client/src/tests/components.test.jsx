import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Logo from '../components/Logo';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import StarRating from '../components/StarRating';
import VehicleCard from '../components/VehicleCard';
import { AuthProvider } from '../context/AuthContext';
import { CompareProvider } from '../context/CompareContext';
import NotFoundPage from '../pages/NotFoundPage';
import AboutPage from '../pages/AboutPage';

describe('Core UI Components', () => {
  it('renders AutoVerse logo and optional tagline', () => {
    render(<Logo showTagline />);
    expect(screen.getByText(/Auto/i)).toBeInTheDocument();
    expect(screen.getByText(/Discover\. Compare\. Drive\./i)).toBeInTheDocument();
  });

  it('renders EmptyState title and description', () => {
    render(<EmptyState title="Nothing here" description="Try another query" />);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
    expect(screen.getByText('Try another query')).toBeInTheDocument();
  });

  it('triggers ConfirmDialog callbacks on click', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ConfirmDialog
        open
        title="Delete item"
        message="Confirm deletion"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );
    fireEvent.click(screen.getByText('Confirm'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText('Cancel'));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('allows selecting rating in interactive StarRating', () => {
    const onChange = vi.fn();
    render(<StarRating value={3} onChange={onChange} />);
    fireEvent.click(screen.getByLabelText('Rate 5 stars'));
    expect(onChange).toHaveBeenCalledWith(5);
  });

  it('renders VehicleCard with specs and price', () => {
    const sample = {
      _id: 'v1',
      slug: 'tata-nexon-ev',
      model: 'Nexon EV',
      variant: 'Empowered+ LR',
      year: 2025,
      price: 1699000,
      bodyType: 'SUV',
      fuelType: 'Electric',
      featured: true,
      ratingAverage: 4.5,
      brandId: { name: 'Tata', slug: 'tata' },
      specifications: {
        horsepower: 145,
        electricRangeKm: 465,
        seatingCapacity: 5,
      },
    };

    render(
      <MemoryRouter>
        <AuthProvider>
          <CompareProvider>
            <VehicleCard vehicle={sample} />
          </CompareProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Nexon EV')).toBeInTheDocument();
    expect(screen.getByText('Tata')).toBeInTheDocument();
    expect(screen.getByText('₹16.99 Lakh')).toBeInTheDocument();
    expect(screen.getByText('145 bhp')).toBeInTheDocument();
    expect(screen.getByText('465 km')).toBeInTheDocument();
  });

  it('renders NotFoundPage and AboutPage cleanly', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
        <AboutPage />
      </MemoryRouter>
    );
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByText('About AutoVerse')).toBeInTheDocument();
  });
});
