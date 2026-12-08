import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderIntl } from '../utils/intl';
import { ProductCards } from '@/components/story/ProductCards';
import { ClosingBlock } from '@/components/story/ClosingBlock';
import type { Product } from '@/config/site';

describe('ProductCards', () => {
  it('omits the size row when size is missing', () => {
    const products: Product[] = [{ id: 'restaurant' }];
    renderIntl(<ProductCards products={products} />);
    expect(screen.queryByText("O'lcham")).toBeNull();
  });

  it('shows size, thickness and min order when present', () => {
    const products: Product[] = [{ id: 'office', size: '30×50 sm', thicknessMicron: 20, minOrder: 5000 }];
    renderIntl(<ProductCards products={products} />);
    expect(screen.getByText('30×50 sm')).toBeInTheDocument();
    expect(screen.getByText(/20/)).toBeInTheDocument();
    expect(screen.getByText(/5[\s ]?000/)).toBeInTheDocument();
  });
});

describe('ClosingBlock', () => {
  it('renders no stats block when stats are empty', () => {
    renderIntl(<ClosingBlock stats={[]} />);
    expect(screen.queryByTestId('stats')).toBeNull();
  });

  it('renders stats when given', () => {
    renderIntl(<ClosingBlock stats={[{ labelKey: 'clients', value: '120+' }]} />);
    expect(screen.getByTestId('stats')).toHaveTextContent('120+');
  });

  it('renders no phone link when phone is missing', () => {
    const { container } = renderIntl(<ClosingBlock stats={[]} />);
    expect(container.querySelector('a[href^="tel:"]')).toBeNull();
  });

  it('renders the phone as text and tel link when given', () => {
    renderIntl(<ClosingBlock stats={[]} phone="+998901234567" />);
    expect(screen.getByRole('link', { name: '+998901234567' })).toHaveAttribute('href', 'tel:+998901234567');
  });

  it('has the #quote anchor', () => {
    const { container } = renderIntl(<ClosingBlock stats={[]} />);
    expect(container.querySelector('#quote')).not.toBeNull();
  });
});
